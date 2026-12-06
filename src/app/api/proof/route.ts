import { ok, handle } from '@/lib/server/api';
import { q } from '@/lib/server/db';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
/** Every stake we have on record, with its Solana transaction, so anyone can check our database against the chain
 *  (`node scripts/verify-onchain.mjs`). No names or emails: only the public wallet address, which is already on chain.
 *  Test accounts and house seeds are included and labelled, never hidden. */
export async function GET() {
  return handle(async () => {
    const rows = await q<{ slug: string; bet_vault: string; mint: string; wallet: string; kind: string; side: string; amount: string; sig: string | null; test: boolean; at: string }>(
      `select t.slug, t.bet_vault, t.collateral_mint mint, s.wallet, s.wallet_kind kind, s.side, s.amount::text amount, split_part(s.sig, ':', 1) sig, coalesce(u.is_test, false) test, s.created_at at
         from stakes s join tickets t on t.id = s.ticket_id left join users u on u.id = s.user_id
        where t.status not in ('failed', 'pending') order by s.created_at desc limit 3000`);
    return ok({ stakes: rows, at: new Date().toISOString(), note: 'Compare with Solana devnet. House = Ticket treasury seed. test = our own test accounts (left out of /numbers).' });
  });
}
