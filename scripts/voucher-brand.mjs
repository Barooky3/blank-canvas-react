#!/usr/bin/env node
// Swap the customer-facing voucher brand (Rewarble / Rewup / EvixCard).
// Usage: node scripts/voucher-brand.mjs evixcard | rewup | rewarble
// Internal identifiers (paymentMethod 'rewarble', checkout_reference prefixes,
// sessionStorage keys, file names) are intentionally left untouched so existing
// orders, admin tooling and edge functions keep working.
import { readFileSync, writeFileSync } from 'node:fs';

const BRANDS = {
  rewarble: 'Rewarble',
  rewup: 'Rewup',
  evixcard: 'EvixCard',
};

const target = process.argv[2];
if (!BRANDS[target]) {
  console.error(`Usage: node scripts/voucher-brand.mjs ${Object.keys(BRANDS).join('|')}`);
  process.exit(1);
}

const cfg = 'src/config/voucher.ts';
const cfgSrc = readFileSync(cfg, 'utf8');
const activeRe = /ACTIVE_VOUCHER: keyof typeof VOUCHER_BRANDS = '(\w+)'/;
const current = cfgSrc.match(activeRe)?.[1];
if (!BRANDS[current]) {
  console.error(`Could not read current ACTIVE_VOUCHER from ${cfg}`);
  process.exit(1);
}
if (current === target) {
  console.log(`Already on ${target}, nothing to do.`);
  process.exit(0);
}

const FILES = [
  'src/pages/Rewarble.tsx',
  'src/pages/PaypalEneba.tsx',
  'src/pages/IdealPayment.tsx',
  'src/pages/Account.tsx',
  'src/pages/AdminOrders.tsx',
  'src/pages/EmailPreview.tsx',
  'src/components/PaymentMethodExplainer.tsx',
  'src/components/chat/ChatPresets.tsx',
  'src/components/SocialProofPopup.tsx',
  'supabase/functions/admin-orders/index.ts',
  'supabase/functions/handle-order-action/index.ts',
  'supabase/functions/request-order-approval/index.ts',
];

const from = BRANDS[current];
const to = BRANDS[target];

// Skip component identifiers like `const Rewarble =` / `export default Rewarble`.
const nameRe = new RegExp(`(?<!const |default )\\b${from}\\b`, 'g');
const upperRe = new RegExp(`\\b${from.toUpperCase()} CODE\\b`, 'g');

let total = 0;
for (const file of FILES) {
  const src = readFileSync(file, 'utf8');
  const out = src.replace(nameRe, to).replace(upperRe, `${to.toUpperCase()} CODE`);
  if (out !== src) {
    writeFileSync(file, out);
    const n = (src.match(nameRe) || []).length + (src.match(upperRe) || []).length;
    total += n;
    console.log(`${file}: ${n}`);
  }
}

writeFileSync(cfg, cfgSrc.replace(activeRe, `ACTIVE_VOUCHER: keyof typeof VOUCHER_BRANDS = '${target}'`));
console.log(`Done: ${total} replacements, ${current} -> ${target}`);
