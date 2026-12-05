import { createHmac, timingSafeEqual } from "node:crypto";
import {
  adminDb, json, sendEmail, adminNotifyHtml, ADMIN_EMAIL, SITE_URL, RESEND_KEY,
} from "../_lib/contact.js";

// Resend "email.received" webhook. Customers who hit "Reply" in their mail
// client write to reply+<reply_token>@<INBOUND_DOMAIN>; we thread that reply
// into the matching conversation so it shows up in the admin Messages tab.
const WEBHOOK_SECRET = process.env.RESEND_WEBHOOK_SECRET || "";
const TOKEN_RE = /reply\+([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})@/i;
const EMAIL_RE = /<?([^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)>?/;

function verifySignature(payload: string, headers: Headers): boolean {
  if (!WEBHOOK_SECRET) return false;
  const id = headers.get("svix-id");
  const ts = headers.get("svix-timestamp");
  const sigHeader = headers.get("svix-signature");
  if (!id || !ts || !sigHeader) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 5 * 60) return false;

  const key = Buffer.from(WEBHOOK_SECRET.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${ts}.${payload}`).digest();
  return sigHeader.split(" ").some((part) => {
    const [, sig] = part.split(",");
    if (!sig) return false;
    const given = Buffer.from(sig, "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

function htmlToText(html: string): string {
  return html
    .replace(/<blockquote[\s\S]*?<\/blockquote>/gi, "")
    .replace(/<div class="gmail_quote[\s\S]*$/i, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/** Keeps only the new part of a reply, dropping the quoted original message. */
function stripQuoted(text: string): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const cutMarkers = [
    /^On .+wrote:\s*$/i,
    /^Le .+a écrit\s*:\s*$/i,
    /^Op .+schreef .+:\s*$/i,
    /^Am .+schrieb .+:\s*$/i,
    /^-{2,}\s*(Original Message|Message d'origine|Oorspronkelijk bericht)/i,
    /^_{5,}/,
    /^From:\s.+/i,
    /^(De|Van|Von)\s*:\s.+/i,
    /^Sent from my /i,
    /^Envoyé de mon /i,
  ];
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    // Gmail sometimes wraps "On ... wrote:" across two lines.
    const joined = `${line} ${(lines[i + 1] || "").trim()}`;
    if (cutMarkers.some((re) => re.test(line) || re.test(joined))) break;
    if (line.startsWith(">")) continue;
    out.push(lines[i]);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

async function fetchReceivedEmail(id: string) {
  const res = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${RESEND_KEY}` },
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
  return (await res.json()) as {
    id: string; from: string; to: string[]; cc?: string[]; subject?: string;
    text?: string | null; html?: string | null; received_for?: string[];
  };
}

async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const payload = await req.text();
  if (!verifySignature(payload, req.headers)) return json({ error: "Invalid signature" }, 401);

  let event: { type?: string; data?: { email_id?: string; id?: string } };
  try { event = JSON.parse(payload); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (event.type !== "email.received") return json({ ok: true, ignored: event.type });

  const emailId = event.data?.email_id || event.data?.id;
  if (!emailId) return json({ error: "Missing email id" }, 400);

  const email = await fetchReceivedEmail(emailId);
  const db = adminDb();

  const { data: dup } = await db
    .from("contact_messages").select("id").eq("inbound_email_id", email.id).maybeSingle();
  if (dup) return json({ ok: true, duplicate: true });

  const fromEmail = (EMAIL_RE.exec(email.from || "")?.[1] || "").toLowerCase();
  const recipients = [...(email.to || []), ...(email.cc || []), ...(email.received_for || [])].join(" ");
  const token = TOKEN_RE.exec(recipients)?.[1];

  type Convo = { id: string; customer_name: string; customer_email: string; subject: string };
  let convo: Convo | null = null;
  if (token) {
    const { data } = await db
      .from("contact_conversations")
      .select("id, customer_name, customer_email, subject")
      .eq("reply_token", token)
      .maybeSingle();
    convo = data;
  }
  if (!convo && fromEmail) {
    const { data } = await db
      .from("contact_conversations")
      .select("id, customer_name, customer_email, subject")
      .eq("customer_email", fromEmail)
      .order("last_message_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    convo = data;
  }

  const raw = email.text?.trim() ? email.text : htmlToText(email.html || "");
  const body = (stripQuoted(raw) || raw.trim()).slice(0, 5000);
  const now = new Date().toISOString();

  if (!convo) {
    // Unknown sender with no token: open a fresh conversation so nothing is lost.
    const name = (email.from || "").replace(/<.*>/, "").replace(/"/g, "").trim() || fromEmail || "Unknown";
    const { data: created, error } = await db
      .from("contact_conversations")
      .insert({
        customer_name: name.slice(0, 120), customer_email: fromEmail || "unknown@unknown",
        subject: (email.subject || "").slice(0, 200), status: "new", admin_unread: true,
      })
      .select("id, customer_name, customer_email, subject")
      .single();
    if (error || !created) return json({ error: "Could not save email" }, 500);
    convo = created;
  }

  if (!body) return json({ ok: true, empty: true });

  const { error: mErr } = await db.from("contact_messages").insert({
    conversation_id: convo.id, sender: "customer", body, created_at: now, inbound_email_id: email.id,
  });
  if (mErr) {
    if (mErr.code === "23505") return json({ ok: true, duplicate: true });
    return json({ error: mErr.message }, 500);
  }

  await db
    .from("contact_conversations")
    .update({ admin_unread: true, last_message_at: now })
    .eq("id", convo.id);

  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `Reply from ${convo.customer_name}: ${convo.subject || "conversation"}`,
    replyTo: convo.customer_email,
    html: adminNotifyHtml({
      customerName: convo.customer_name, customerEmail: convo.customer_email, subject: convo.subject,
      body, adminUrl: `${SITE_URL}/admin/orders?tab=messages`, isReply: true,
    }),
  });

  return json({ ok: true });
}

export default { fetch: handler };
