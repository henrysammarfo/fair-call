import { PublicKey } from '@solana/web3.js';
import { withUser, ok, fail } from '@/lib/server/api';
import { fundPractice } from '@/lib/server/ticket/service';
import { q } from '@/lib/server/db';
import { allow, clientIp } from '@/lib/server/rate';
export const runtime = 'nodejs';
export const maxDuration = 60;
/** Practice money. No-wallet accounts: 25 from the Ticket treasury, once. Solflare: the pm-AMM devnet faucet (1,000 mUSDC, 1 per hour per wallet). */
export async function POST(req: Request) {
  return withUser(req, async (u) => {
    const w = (await q<{ wallet_login: string | null }>('select wallet_login from users where id = $1', [u.id]))[0]?.wallet_login;
    if (!(await allow('practice', await clientIp(), 6, 3600))) return fail('Too many requests. Try again later.', 429);
    if (!w) { const sig = await fundPractice(u.id); return ok({ ok: true, sig, source: 'ticket' }); }
    new PublicKey(w);
    const r = await fetch('https://pm-amm-devnet.vercel.app/api/faucet', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ wallet: w, role: 'player' }) });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) return fail(typeof body?.error === 'string' ? `The devnet faucet said: ${body.error}`.slice(0, 200) : 'The devnet faucet is busy. Try again later.', 429);
    return ok({ ok: true, sig: body.signature ?? null, source: 'pm-amm faucet' });
  }, { write: true });
}
