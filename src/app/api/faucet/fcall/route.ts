import { PublicKey } from '@solana/web3.js';
import { ok, fail, withUser } from '@/lib/server/api';
import { q, one } from '@/lib/server/db';
import { sha256 } from '@/lib/server/crypto';
import { mintFcall, explorer, MICRO } from '@/lib/server/chain';
export const runtime = 'nodejs';
export const maxDuration = 30;

const FAUCET_FCALL = 100;
const WINDOW_H = 24, IP_PER_HOUR = 5;

/** FCALL faucet: 100 FCALL once per 24 hours per account and per wallet, and at most 5 claims an hour from one IP. Stored in Postgres, not the browser. */
export async function POST(req: Request) {
  return withUser(req, async (u) => {
    const wallet = u.seat_pubkey;
    const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
    const ipHash = sha256('fcall-ip:' + ip);
    const last = await one<{ next: string }>(
      `select (max(created_at) + interval '${WINDOW_H} hours')::text next from fcall_faucet where (user_id = $1 or wallet = $2) and created_at > now() - interval '${WINDOW_H} hours'`, [u.id, wallet]);
    if (last?.next) return fail(`You already got FCALL today. You can ask again after ${new Date(last.next).toUTCString().slice(17, 22)} UTC.`, 429, { next: last.next });
    const ipCount = await one<{ n: string }>(`select count(*)::text n from fcall_faucet where ip_hash = $1 and created_at > now() - interval '1 hour'`, [ipHash]);
    if (Number(ipCount?.n ?? 0) >= IP_PER_HOUR) return fail('Too many FCALL requests from this network. Try again in an hour.', 429);
    const micro = BigInt(FAUCET_FCALL * MICRO);
    let row: { id: string } | null;
    try {
      row = await one<{ id: string }>('insert into fcall_faucet (user_id, wallet, ip_hash, amount) values ($1,$2,$3,$4) returning id', [u.id, wallet, ipHash, micro.toString()]);
    } catch { return fail('You already got FCALL today. Try again tomorrow.', 429); }
    try {
      const sig = await mintFcall(new PublicKey(wallet), micro);
      await q('update fcall_faucet set sig = $2 where id = $1', [row!.id, sig]);
      await q('insert into money_moves(user_id, kind, amount, sig) values ($1,$2,$3,$4)', [u.id, 'fcall', micro.toString(), sig]);
      return ok({ amount: micro.toString(), sig, explorer: explorer(sig) });
    } catch (e) {
      await q('delete from fcall_faucet where id = $1', [row!.id]); // nothing was sent, so free the slot
      throw e;
    }
  }, { write: true });
}
