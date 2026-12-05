import { PublicKey } from '@solana/web3.js';
import { randomBytes } from 'node:crypto';
import { ok, fail, handle, sameOrigin } from '@/lib/server/api';
import { q } from '@/lib/server/db';
import { allow, clientIp } from '@/lib/server/rate';
import { walletMessage } from '@/lib/server/wallet-auth';
export const runtime = 'nodejs';
/** Step 1 of wallet sign-in: a one-time message for the wallet to sign. Valid for 5 minutes. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403);
  return handle(async () => {
    const b = await req.json().catch(() => null);
    let pk: PublicKey; try { pk = new PublicKey(String(b?.pubkey ?? '')); } catch { return fail('That wallet address is not valid.'); }
    if (!(await allow('nonce', await clientIp(), 30, 600))) return fail('Too many sign-in attempts. Wait a few minutes.', 429);
    const nonce = randomBytes(16).toString('hex');
    await q('insert into wallet_nonces(nonce, pubkey) values ($1, $2)', [nonce, pk.toBase58()]);
    const host = new URL(req.url).host;
    return ok({ nonce, message: walletMessage(host, pk.toBase58(), nonce) });
  });
}
