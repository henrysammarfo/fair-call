import 'server-only';
import { PublicKey } from '@solana/web3.js';
import { q } from '../db';
import { readVault, type VaultView } from './pm';
import { publicTicket, type TicketRow } from './service';

// Short in-memory cache so a busy list page does not hammer the RPC. On-chain stays the source of truth.
const cache = new Map<string, { at: number; v: VaultView | null }>();
export async function vaultCached(bv: string, maxAgeMs = 8000) {
  const c = cache.get(bv);
  if (c && Date.now() - c.at < maxAgeMs) return c.v;
  const v = await readVault(new PublicKey(bv)).catch(() => c?.v ?? null);
  cache.set(bv, { at: Date.now(), v });
  return v;
}
export const dropVaultCache = (bv: string) => cache.delete(bv);

/** Real people only: no house seeds and no accounts flagged as tests. Counted from our own stake records. */
export async function realCounts(ids: string[]) {
  const m = new Map<string, { people: number; staked: string; faces: { a: string; n: string }[] }>();
  if (!ids.length) return m;
  const rows = await q<{ ticket_id: string; people: string; staked: string }>(
    `select s.ticket_id, count(distinct coalesce(s.user_id::text, s.wallet))::text people, coalesce(sum(s.amount),0)::text staked
       from stakes s left join users u on u.id = s.user_id
      where s.ticket_id = any($1::uuid[]) and s.wallet_kind <> 'house' and coalesce(u.is_test, false) = false group by s.ticket_id`, [ids]);
  // Fair Call's joiner faces: the latest real accounts that staked (same avatar rule: picked face, else photo, else a seeded face).
  const fr = await q<{ ticket_id: string; a: string; n: string }>(
    `select t.ticket_id, coalesce(u.avatar, 'u:' || u.photo_url, 's:' || substr(md5(u.id::text), 1, 10)) a, upper(left(coalesce(nullif(u.display_name, ''), 'S'), 1)) n
       from (select ticket_id, user_id, max(created_at) at from stakes where ticket_id = any($1::uuid[]) and wallet_kind <> 'house' and user_id is not null group by ticket_id, user_id) t
       join users u on u.id = t.user_id where not u.is_test order by t.at desc`, [ids]);
  const faces = new Map<string, { a: string; n: string }[]>();
  for (const f of fr) { const l = faces.get(f.ticket_id) ?? []; if (l.length < 5) l.push({ a: f.a, n: f.n }); faces.set(f.ticket_id, l); }
  for (const r of rows) m.set(r.ticket_id, { people: Number(r.people), staked: r.staked, faces: faces.get(r.ticket_id) ?? [] });
  return m;
}

export async function listPublic(filter: 'open' | 'live' | 'done' | 'all' = 'all') {
  const where = filter === 'open' ? `status = 'open'` : filter === 'live' ? `status in ('open','live')` : filter === 'done' ? `status in ('resolved','settled','voided','refunding')` : `status <> 'failed' and status <> 'pending'`;
  const rows = await q<TicketRow>(`select * from tickets where hidden = false and ${where} order by featured desc, (status = 'open') desc, commit_end asc limit 60`);
  const vs = await Promise.all(rows.map((r) => (r.bet_vault ? vaultCached(r.bet_vault) : Promise.resolve(null))));
  const titles = new Map(rows.map((r) => [r.id, r.title]));
  const real = await realCounts(rows.map((r) => r.id));
  return rows.map((r, i) => ({ ...publicTicket(r, vs[i], real.get(r.id)), id: r.id, legTitles: r.leg_a ? [titles.get(r.leg_a) ?? null, titles.get(r.leg_b!) ?? null] : null }));
}
