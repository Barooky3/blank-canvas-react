-- Customer replies sent straight from their mail client arrive via the Resend
-- inbound webhook. Storing the Resend email id makes webhook retries idempotent.
alter table public.contact_messages
  add column if not exists inbound_email_id text;

create unique index if not exists contact_messages_inbound_email_id_key
  on public.contact_messages (inbound_email_id)
  where inbound_email_id is not null;
