import 'server-only';
import { headers } from 'next/headers';
import { q, one } from './db';
import { sha256 } from './crypto';

/** Sliding-window limit stored in Postgres, so it holds across serverless instances. Returns false when over.
 *  Insert first, then count the events up to and including ours, so concurrent callers can never get past the limit. */
export async function allow(bucket: string, key: string, limit: number, windowSecs: number): Promise<boolean> {
  const k = sha256(key);
  const r = await one<{ id: string; n: string }>(`with ins as (insert into rate_events(bucket, key_hash) values ($1, $2) returning id)
    select (select id from ins)::text id, ((select count(*) from rate_events where bucket = $1 and key_hash = $2 and created_at > now() - ($3 || ' seconds')::interval and id < (select id from ins)) + 1)::text n`, [bucket, k, String(windowSecs)]);
  if (!r || Number(r.n) > limit) { if (r) await q('delete from rate_events where id = $1', [r.id]).catch(() => null); return false; }
  return true;
}
export async function clientIp() {
  const h = await headers();
  return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}
