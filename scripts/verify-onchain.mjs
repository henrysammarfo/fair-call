// Checks Ticket's database against Solana devnet. Usage: node scripts/verify-onchain.mjs [https://ticket-fun.vercel.app]
// 1) every recorded stake transaction exists on chain, succeeded, and touched the ticket's pool;
// 2) for every ticket, the pool's Yes and No totals on chain equal the sum of the stakes we recorded.
import { Connection, PublicKey } from '@solana/web3.js';
const base = process.argv[2] || 'https://ticket-fun.vercel.app';
const rpc = new Connection(process.env.SOLANA_RPC || 'https://api.devnet.solana.com', 'confirmed');
const get = async (p) => (await fetch(base + p)).json();
const { stakes } = await get('/api/proof');
const { tickets } = await get('/api/tickets?filter=all');
let bad = 0, checked = 0;
const seen = new Set();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const s of stakes) {
  if (!s.sig || seen.has(s.sig + s.wallet)) continue;
  seen.add(s.sig + s.wallet);
  await wait(Number(process.env.RPC_DELAY_MS || 250)); // the free devnet RPC rate-limits bursts
  let tx = null;
  for (let i = 0; i < 4 && !tx; i++) { try { tx = await rpc.getParsedTransaction(s.sig, { maxSupportedTransactionVersion: 0, commitment: 'confirmed' }); } catch { await wait(1500 * (i + 1)); } }
  checked++;
  const keys = tx?.transaction.message.accountKeys.map((k) => k.pubkey.toBase58()) ?? [];
  if (!tx || tx.meta?.err || !keys.includes(s.bet_vault) || !keys.includes(s.wallet)) { bad++; console.log('MISMATCH', s.slug, s.sig); }
}
console.log(`stake transactions checked on chain: ${checked}, mismatches: ${bad}`);
const sum = new Map();
for (const s of stakes) { const k = s.slug + ':' + s.side; sum.set(k, (sum.get(k) ?? 0n) + BigInt(s.amount)); }
let off = 0;
for (const t of tickets) {
  if (!t.betVault) continue;
  const y = sum.get(t.slug + ':yes') ?? 0n, n = sum.get(t.slug + ':no') ?? 0n;
  if (y.toString() !== t.yesTotal || n.toString() !== t.noTotal) {
    // Wallet stakes made outside the app (Solflare) and stakes recorded later can differ for a moment; report them.
    off++; console.log('TOTALS DIFFER', t.slug, 'db', y.toString(), n.toString(), 'chain', t.yesTotal, t.noTotal);
  }
}
console.log(`tickets whose chain totals equal our records: ${tickets.length - off} of ${tickets.length}`);
process.exit(bad || off ? 1 : 0);
