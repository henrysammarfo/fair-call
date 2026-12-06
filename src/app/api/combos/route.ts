import { withUser, ok, fail } from '@/lib/server/api';
import { q } from '@/lib/server/db';
import { listTicket, type TicketRow } from '@/lib/server/ticket/service';
import { allow } from '@/lib/server/rate';
export const runtime = 'nodejs';
export const maxDuration = 60;
const sideWord = (s: 1 | 2) => (s === 1 ? 'Yes' : 'No');
/** Combine two open tickets into one: a new pm-AMM bet vault whose rule (locked on chain) is "both legs hit". */
export async function POST(req: Request) {
  return withUser(req, async (u) => {
    const b = await req.json().catch(() => null);
    const a = String(b?.legA ?? ''), c = String(b?.legB ?? '');
    const sa = b?.sideA === 2 ? 2 : b?.sideA === 1 ? 1 : null, sb = b?.sideB === 2 ? 2 : b?.sideB === 1 ? 1 : null;
    if (!/^[0-9a-f-]{36}$/.test(a) || !/^[0-9a-f-]{36}$/.test(c) || a === c || !sa || !sb) return fail('Pick two different tickets and a side for each.');
    const legs = await q<TicketRow>(`select * from tickets where id = any($1::uuid[]) and status = 'open' and hidden = false and lane <> 'combo'`, [[a, c]]);
    if (legs.length !== 2) return fail('Both tickets must still be open.');
    const la = legs.find((l) => l.id === a)!, lb = legs.find((l) => l.id === c)!;
    const same = await q<{ slug: string }>(`select slug from tickets where lane = 'combo' and status = 'open' and ((leg_a = $1 and leg_b = $2 and side_a = $3 and side_b = $4) or (leg_a = $2 and leg_b = $1 and side_a = $4 and side_b = $3))`, [a, c, sa, sb]);
    if (same[0]) return ok({ slug: same[0].slug, existed: true });
    if (!(await allow('combo', u.id, 3, 86400))) return fail('You can make 3 combos a day.', 429);
    const commitEnd = new Date(Math.min(new Date(la.commit_end).getTime(), new Date(lb.commit_end).getTime()));
    const marketEnd = new Date(Math.max(new Date(la.market_end).getTime(), new Date(lb.market_end).getTime()) + 60_000);
    if (commitEnd.getTime() - Date.now() < 10 * 60_000) return fail('One of those tickets closes too soon to combine.');
    const short = (t: string) => (t.length > 26 ? t.slice(0, 25) + '…' : t);
    const title = `${sideWord(sa)} ${short(la.title)} + ${sideWord(sb)} ${short(lb.title)}`.slice(0, 64);
    const rule = `Combo, both must hit. Yes if ticket "${la.title}" settles ${sideWord(sa)} AND ticket "${lb.title}" settles ${sideWord(sb)} (each by its own locked rule). No if both settle and either misses. If either ticket is voided, this combo is not resolved and every stake is refunded after the grace period.`;
    const slug = `combo-${la.slug.slice(0, 24)}-${lb.slug.slice(0, 24)}-${Date.now().toString(36)}`.replace(/[^a-z0-9-]/g, '');
    const t = await listTicket({ slug, lane: 'combo', category: 'Combo', title, yes_means: 'Both legs hit', no_means: 'At least one leg misses', rule_text: rule,
      source_name: 'The two legs, settled on chain', source_url: '/now/' + la.slug, commit_end: commitEnd, market_end: marketEnd, void_grace_secs: 3 * 86400,
      combo: { legA: a, legB: c, sideA: sa, sideB: sb }, createdBy: u.id });
    return ok({ slug: t.slug });
  }, { write: true });
}
