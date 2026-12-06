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
  const m = new Map<string, { people: number; staked: string }>();
  if (!ids.length) return m;
  const rows = await q<{ ticket_id: string; people: string; staked: string }>(
    `select s.ticket_id, count(distinct coalesce(s.user_id::text, s.wallet))::text people, coalesce(sum(s.amount),0)::text staked
       from stakes s left join users u on u.id = s.user_id
      where s.ticket_id = any($1::uuid[]) and s.wallet_kind <> 'house' and coalesce(u.is_test, false) = false group by s.ticket_id`, [ids]);
  for (const r of rows) m.set(r.ticket_id, { people: Number(r.people), staked: r.staked });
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
