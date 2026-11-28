import 'server-only';
import { PublicKey } from '@solana/web3.js';
import { q, one } from './db';
import { sha256 } from './crypto';
import * as chain from './chain';
import { seatOf } from './users';
import { gatherEvidence, judge, tally } from './referee';
import { broadcast } from './supabase';

export type Market = {
  id: string; slug: string; question: string; category: string; yes_means: string; no_means: string;
  sources: { name: string; url: string }[]; unclear_rule: string; deadline: string; rule_hash: string;
  lock_sig: string | null; market_pda: string | null; market_id: string | null; create_sig: string | null;
  status: 'open' | 'deciding' | 'settled' | 'review'; outcome: 'yes' | 'no' | null; price_yes_bps: number;
  volume_micro: string; traders: number; is_example: boolean; created_at: string; creator_user_id: string | null;
};

export const ruleHash = (r: { question: string; yes_means: string; no_means: string; sources: { url: string }[]; unclear_rule: string; deadline: string }) =>
  sha256(JSON.stringify({ v: 1, q: r.question, y: r.yes_means, n: r.no_means, s: r.sources.map((s) => s.url), u: r.unclear_rule, d: r.deadline }));

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').slice(0, 7).join('-') + '-' + Math.random().toString(36).slice(2, 6);

export const MIN_SECONDS = 600;     // 10 minutes; the market program needs at least 300 s and clocks drift (see BUGS.md K4)
export const MAX_SECONDS = 90 * 86400;

export async function createMarket(userId: string | null, r: {
  question: string; yes_means: string; no_means: string; sources: { name: string; url: string }[]; unclear_rule: string; category: string; deadline: Date; isExample?: boolean; liquidityUsd?: number;
}) {
  const now = await chain.chainNow();
  const endTs = Math.floor(r.deadline.getTime() / 1000);
  if (endTs - now < MIN_SECONDS - 30) throw new Error('The deadline must be at least 10 minutes away.');
  if (endTs - now > MAX_SECONDS) throw new Error('The deadline must be within 90 days.');
  const deadlineIso = new Date(endTs * 1000).toISOString();
  const rules = { ...r, deadline: deadlineIso };
  const hash = ruleHash(rules);
  const slug = slugify(r.question);
  // 1. Lock the rules on chain first, so the record shows the rules existed before any trade.
  const lockSig = await chain.memo(`faircall:v1 lock ${slug} rules=${hash}`);
  const row = await one<{ id: string }>(
    `insert into markets (slug, question, category, yes_means, no_means, sources, unclear_rule, deadline, rule_hash, lock_sig, creator_user_id, status, is_example)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'open',$12) returning id`,
    [slug, r.question, r.category, r.yes_means, r.no_means, JSON.stringify(r.sources), r.unclear_rule, deadlineIso, hash, lockSig, userId, !!r.isExample]);
  // 2. Then open the market.
  const made = await chain.createMarketOnChain({ name: r.question, endTs, liquidityUsd: r.liquidityUsd ?? 200 });
  await q('update markets set market_pda = $2, market_id = $3, create_sig = $4 where id = $1', [row!.id, made.marketPda, made.marketId, made.sig]);
  return { id: row!.id, slug };
}

export async function listMarkets(opts: { status?: string; category?: string; page?: number; per?: number; search?: string }) {
  const per = Math.min(Math.max(opts.per ?? 12, 1), 50);
  const page = Math.max(opts.page ?? 1, 1);
  const where: string[] = ['market_pda is not null'];
  const params: unknown[] = [];
  if (opts.status === 'open') where.push(`status = 'open' and deadline > now()`);
  else if (opts.status === 'settled') where.push(`status in ('settled','review')`);
  else if (opts.status === 'closing') where.push(`status in ('open','deciding') and deadline <= now()`);
  if (opts.category && opts.category !== 'All') { params.push(opts.category); where.push(`category = $${params.length}`); }
  if (opts.search) { params.push('%' + opts.search.slice(0, 80) + '%'); where.push(`question ilike $${params.length}`); }
  const w = where.join(' and ');
  const total = await one<{ n: string }>(`select count(*)::text n from markets where ${w}`, params);
  params.push(per, (page - 1) * per);
  const rows = await q<Market>(`select markets.*, (select coalesce(json_agg(s.p order by s.t), '[]'::json) from (select price_after_bps p, created_at t from trades where trades.market_id = markets.id order by created_at desc limit 30) s) spark from markets where ${w} order by (status='open' and deadline > now()) desc, is_example desc, volume_micro desc, created_at desc limit $${params.length - 1} offset $${params.length}`, params);
  return { rows, total: Number(total?.n ?? 0), page, per };
}

export const getMarket = (slug: string) => one<Market>('select * from markets where slug = $1', [slug]);

export async function priceHistory(marketId: string) {
  return q<{ t: string; p: number }>(`select created_at t, price_after_bps p from trades where market_id = $1 order by created_at asc limit 500`, [marketId]);
}

async function refreshPrice(m: Market) {
  const st = await chain.marketState(m.market_pda!);
  if (!st) return m.price_yes_bps;
  const bps = Math.round(st.price * 10000);
  await q('update markets set price_yes_bps = $2 where id = $1', [m.id, bps]);
  return bps;
}

export async function trade(userId: string, slug: string, side: 'yes' | 'no', action: 'buy' | 'sell', amountMicro: bigint) {
  const m = await getMarket(slug);
  if (!m || !m.market_pda) throw new Error('That question does not exist.');
  if (m.status !== 'open' || new Date(m.deadline).getTime() <= Date.now()) throw new Error('This question has closed. No more trades.');
  const seat = await seatOf(userId);
  const st = await chain.marketState(m.market_pda);
  const tokenMint = side === 'yes' ? st!.yesMint : st!.noMint;
  let amountIn = amountMicro;
  if (action === 'sell') {
    const held = await chain.tokenBalance(seat.publicKey, tokenMint);
    if (held <= 0n) throw new Error(`You do not hold any ${side === 'yes' ? 'Yes' : 'No'} yet.`);
    amountIn = amountMicro > held || amountMicro <= 0n ? held : amountMicro;
  }
  const outMint = action === 'buy' ? tokenMint : chain.mint();
  const before = await chain.tokenBalance(seat.publicKey, outMint);
  const dir: chain.Dir = action === 'buy' ? (side === 'yes' ? 'usdcToYes' : 'usdcToNo') : (side === 'yes' ? 'yesToUsdc' : 'noToUsdc');
  const sig = await chain.swap(seat, m.market_pda, dir, amountIn);
  const after = await chain.tokenBalance(seat.publicKey, outMint);
  const bps = await refreshPrice(m);
  const firstTime = !(await one('select 1 from trades where market_id = $1 and user_id = $2', [m.id, userId]));
  await q('insert into trades (market_id, user_id, side, action, amount_in, amount_out, price_after_bps, sig) values ($1,$2,$3,$4,$5,$6,$7,$8)',
    [m.id, userId, side, action, amountIn.toString(), (after - before).toString(), bps, sig]);
  await q('update markets set volume_micro = volume_micro + $2, traders = traders + $3 where id = $1',
    [m.id, (action === 'buy' ? amountIn : after - before).toString(), firstTime ? 1 : 0]);
  broadcast(slug, { kind: 'trade', priceYesBps: bps }).catch(() => {});
  return { sig, received: (after - before).toString(), priceYesBps: bps };
}

export async function positions(userId: string) {
  const seat = await seatOf(userId);
  const ms = await q<Market & { paid: string; got_back: string }>(
    `select m.*, coalesce(sum(case when t.action='buy' then t.amount_in else 0 end),0)::text paid,
            coalesce(sum(case when t.action='sell' then t.amount_out else 0 end),0)::text got_back
       from markets m join trades t on t.market_id = m.id where t.user_id = $1 group by m.id order by max(t.created_at) desc limit 50`, [userId]);
  const claimed = await q<{ market_id: string; amount: string; sig: string }>('select market_id, amount::text, sig from claims where user_id = $1', [userId]);
  return Promise.all(ms.map(async (m) => {
    const c = chain.client(seat);
    const pda = new PublicKey(m.market_pda!);
    const [yes, no] = await Promise.all([chain.tokenBalance(seat.publicKey, c.yesMint(pda)), chain.tokenBalance(seat.publicKey, c.noMint(pda))]);
    const cl = claimed.find((x) => x.market_id === m.id);
    return { market: m, yes: yes.toString(), no: no.toString(), paid: m.paid, gotBack: m.got_back, claimed: cl ? { amount: cl.amount, sig: cl.sig } : null };
  }));
}

export async function collect(userId: string, slug: string) {
  const m = await getMarket(slug);
  if (!m || m.status !== 'settled' || !m.outcome) throw new Error('This question is not settled yet.');
  const done = await one('select 1 from claims where market_id = $1 and user_id = $2', [m.id, userId]);
  if (done) throw new Error('You already collected this one.');
  const seat = await seatOf(userId);
  const c = chain.client(seat);
  const pda = new PublicKey(m.market_pda!);
  const winning = await chain.tokenBalance(seat.publicKey, m.outcome === 'yes' ? c.yesMint(pda) : c.noMint(pda));
  if (winning <= 0n) throw new Error('You have nothing to collect on this one.');
  const before = await chain.tokenBalance(seat.publicKey);
  const sig = await chain.claim(seat, m.market_pda!);
  const after = await chain.tokenBalance(seat.publicKey);
  await q('insert into claims (market_id, user_id, amount, sig) values ($1,$2,$3,$4) on conflict do nothing', [m.id, userId, (after - before).toString(), sig]);
  await q('insert into money_moves(user_id, kind, amount, sig) values ($1,$2,$3,$4)', [userId, 'win', (after - before).toString(), sig]);
  return { sig, amount: (after - before).toString() };
}

export async function latestVerdict(marketId: string) {
  return one<{ id: string; status: string; outcome: string | null; evidence: unknown; votes: unknown; summary: string | null; memo_sig: string | null; resolve_sig: string | null; started_at: string; finished_at: string | null }>(
    'select * from verdicts where market_id = $1 order by started_at desc limit 1', [marketId]);
}

/** Runs the referee once a question has closed. Safe to call many times; only one run happens at a time. */
export async function decide(slug: string) {
  const m = await getMarket(slug);
  if (!m || !m.market_pda) throw new Error('That question does not exist.');
  if (m.status === 'settled') return { status: 'settled' as const };
  if (new Date(m.deadline).getTime() > Date.now()) throw new Error('The deadline has not passed yet.');
  const st = await chain.marketState(m.market_pda);
  if (st && st.endTs > (await chain.chainNow())) throw new Error('The deadline has not passed on chain yet. Try in a few seconds.');
  let v: { id: string } | null;
  try {
    await q(`update verdicts set status = 'failed', finished_at = now() where market_id = $1 and status = 'running' and started_at < now() - interval '3 minutes'`, [m.id]);
    v = await one<{ id: string }>(`insert into verdicts (market_id, status) values ($1, 'running') returning id`, [m.id]);
  } catch { return { status: 'deciding' as const }; }
  await q(`update markets set status = 'deciding' where id = $1`, [m.id]);
  broadcast(m.slug, { kind: 'deciding' }).catch(() => {});
  try {
    const evidence = await gatherEvidence(m.question, m.sources, m.slug);
    const votes = await judge({ ...m, deadline: m.deadline }, evidence);
    const t = tally(votes);
    if (!t.outcome && votes.filter((x) => (x as { error?: string }).error).length >= 2) throw new Error('The referees are busy right now. Try again in a minute.');
    const evHash = (await import('./crypto')).sha256(evidence.map((e) => e.hash).join(','));
    const memoSig = await chain.memo(`faircall:v1 verdict ${m.slug} ${t.outcome ?? 'review'} agree=${t.agree}/3 rules=${m.rule_hash} evidence=${evHash}`);
    let resolveSig: string | null = null;
    if (t.outcome && !st?.resolved) resolveSig = await chain.resolveOnChain(m.market_pda, t.outcome);
    const summary = t.outcome ? `${t.agree} of 3 referees answered ${t.outcome === 'yes' ? 'Yes' : 'No'}, each with a quote checked against the page.` : 'The referees did not agree with checked quotes, so nobody wins and everyone gets back what they put in.';
    const stored = evidence.map(({ text: _text, ...e }) => e);
    await q(`update verdicts set status = $2, outcome = $3, evidence = $4, votes = $5, summary = $6, memo_sig = $7, resolve_sig = $8, finished_at = now() where id = $1`,
      [v!.id, t.outcome ? 'decided' : 'review', t.outcome, JSON.stringify(stored), JSON.stringify(votes), summary, memoSig, resolveSig]);
    await q(`update markets set status = $2, outcome = $3 where id = $1`, [m.id, t.outcome ? 'settled' : 'review', t.outcome]);
    if (!t.outcome) await refundAll(m.id).catch((e) => console.error('refund', e));
    broadcast(m.slug, { kind: 'verdict', outcome: t.outcome }).catch(() => {});
    return { status: t.outcome ? 'settled' as const : 'review' as const, outcome: t.outcome };
  } catch (e) {
    await q(`update verdicts set status = 'failed', summary = $2, finished_at = now() where id = $1`, [v!.id, String(e).slice(0, 300)]);
    await q(`update markets set status = 'open' where id = $1 and status = 'deciding'`, [m.id]);
    throw e;
  }
}

/** When the referees cannot agree, nobody wins: every trader gets back what they put in, minus what they already took out. Paid by the treasury, recorded on chain. */
export async function refundAll(marketId: string) {
  const owed = await q<{ user_id: string; seat_pubkey: string; net: string }>(
    `select t.user_id, u.seat_pubkey, (sum(case when t.action='buy' then t.amount_in else 0 end) - sum(case when t.action='sell' then t.amount_out else 0 end))::text net
       from trades t join users u on u.id = t.user_id where t.market_id = $1
        and not exists (select 1 from claims c where c.market_id = t.market_id and c.user_id = t.user_id)
      group by t.user_id, u.seat_pubkey`, [marketId]);
  for (const o of owed) {
    const net = BigInt(o.net);
    if (net <= 0n) continue;
    const sig = await chain.mintPractice(new PublicKey(o.seat_pubkey), net);
    await q('insert into claims (market_id, user_id, amount, sig) values ($1,$2,$3,$4) on conflict do nothing', [marketId, o.user_id, net.toString(), sig]);
    await q('insert into money_moves(user_id, kind, amount, sig) values ($1,$2,$3,$4)', [o.user_id, 'refund', net.toString(), sig]);
  }
}
