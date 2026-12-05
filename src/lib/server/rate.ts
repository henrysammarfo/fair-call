import 'server-only';
import { headers } from 'next/headers';
import { q, one } from './db';
import { sha256 } from './crypto';

/** Sliding-window limit stored in Postgres, so it holds across serverless instances. Returns false when over. */
export async function allow(bucket: string, key: string, limit: number, windowSecs: number): Promise<boolean> {
  const k = sha256(key);
  const r = await one<{ n: string }>(`select count(*)::text n from rate_events where bucket = $1 and key_hash = $2 and created_at > now() - ($3 || ' seconds')::interval`, [bucket, k, String(windowSecs)]);
  if (Number(r?.n ?? 0) >= limit) return false;
  await q('insert into rate_events(bucket, key_hash) values ($1, $2)', [bucket, k]);
  return true;
}
export async function clientIp() {
  const h = await headers();
  return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}
