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

export async function listPublic(filter: 'open' | 'live' | 'done' | 'all' = 'all') {
  const where = filter === 'open' ? `status = 'open'` : filter === 'live' ? `status in ('open','live')` : filter === 'done' ? `status in ('resolved','settled','voided','refunding')` : `status <> 'failed' and status <> 'pending'`;
  const rows = await q<TicketRow>(`select * from tickets where ${where} order by featured desc, (status = 'open') desc, commit_end asc limit 60`);
  const vs = await Promise.all(rows.map((r) => (r.bet_vault ? vaultCached(r.bet_vault) : Promise.resolve(null))));
  const titles = new Map(rows.map((r) => [r.id, r.title]));
  return rows.map((r, i) => ({ ...publicTicket(r, vs[i]), id: r.id, legTitles: r.leg_a ? [titles.get(r.leg_a) ?? null, titles.get(r.leg_b!) ?? null] : null }));
}
