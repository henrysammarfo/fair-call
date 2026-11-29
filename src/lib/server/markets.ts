import 'server-only';
import { q, one } from './db';
import { sha256 } from './crypto';
import * as chain from './chain';
import { seatOf } from './users';
import { gatherEvidence, judge, tally } from './referee';
import { broadcast } from './supabase';
import { bettingClosesAt, MIN_BET } from '@/lib/rules';

export type Market = {
  id: string; slug: string; question: string; category: string; yes_means: string; no_means: string;
  sources: { name: string; url: string }[]; unclear_rule: string; deadline: string; rule_hash: string;
  lock_sig: string | null; market_pda: string | null; market_id: string | null; create_sig: string | null;
  status: 'open' | 'deciding' | 'settled' | 'review'; outcome: 'yes' | 'no' | null; price_yes_bps: number;
  volume_micro: string; traders: number; is_example: boolean; created_at: string; creator_user_id: string | null; mint?: string | null; token?: 'USDC' | 'FCALL'; faces?: { a: string; n: string }[];
};

export const ruleHash = (r: { question: string; yes_means: string; no_means: string; sources: { url: string }[]; unclear_rule: string; deadline: string }) =>
  sha256(JSON.stringify({ v: 1, q: r.question, y: r.yes_means, n: r.no_means, s: r.sources.map((s) => s.url), u: r.unclear_rule, d: r.deadline }));

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').slice(0, 7).join('-') + '-' + Math.random().toString(36).slice(2, 6);

export const MIN_SECONDS = 300;     // 5 minutes, so a question can be asked and settled inside a demo
export const MAX_SECONDS = 90 * 86400;

export async function createMarket(userId: string | null, r: {
  question: string; yes_means: string; no_means: string; sources: { name: string; url: string }[]; unclear_rule: string; category: string; deadline: Date; isExample?: boolean; liquidityUsd?: number; token?: 'USDC' | 'FCALL';
}) {
  const now = await chain.chainNow();
  const endTs = Math.floor(r.deadline.getTime() / 1000);
  if (endTs - now < MIN_SECONDS - 30) throw new Error('The deadline must be at least 5 minutes away.');
  if (endTs - now > MAX_SECONDS) throw new Error('The deadline must be within 90 days.');
  const deadlineIso = new Date(endTs * 1000).toISOString();
  const rules = { ...r, deadline: deadlineIso };
  const hash = ruleHash(rules);
  const slug = slugify(r.question);
  // Opening the market in our program locks the rules fingerprint on chain before any bet can exist.
  const made = await chain.createMarketOnChain({ endTs, ruleHash: hash, seedUsd: (r.liquidityUsd ?? (r.token === 'FCALL' ? 20 : 2)) / 2, token: r.token ?? 'USDC' });
  const row = await one<{ id: string }>(
    `insert into markets (slug, question, category, yes_means, no_means, sources, unclear_rule, deadline, rule_hash, lock_sig, creator_user_id, status, is_example, market_pda, market_id, create_sig, mint)
     values ($1,$2,$3,$4,$5,$6::text::jsonb,$7,$8,$9,$10,$11,'open',$12,$13,$14,$10,$15) returning id`,
    [slug, r.question, r.category, r.yes_means, r.no_means, JSON.stringify(r.sources), r.unclear_rule, deadlineIso, hash, made.sig, userId, !!r.isExample, made.marketPda, made.marketId, chain.mintOf(r.token ?? 'USDC').toBase58()]);
  return { id: row!.id, slug, rule_hash: hash, lock_sig: made.sig as string, market_pda: made.marketPda as string, seed: made.seed, token: r.token ?? 'USDC' };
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
  const rows = await q<Market>(`select markets.*, (select coalesce(json_agg(s.p order by s.t), '[]'::json) from (select price_after_bps p, created_at t from trades where trades.market_id = markets.id order by created_at desc limit 30) s) spark, (select coalesce(json_agg(json_build_object('a', f.a, 'n', f.n)), '[]'::json) from (select coalesce(u.avatar, 'u:' || u.photo_url, 's:' || substr(md5(u.id::text), 1, 10)) a, upper(left(coalesce(nullif(u.display_name, ''), 'S'), 1)) n from (select user_id, max(created_at) t from trades where trades.market_id = markets.id and user_id is not null group by user_id order by max(created_at) desc limit 5) tu join users u on u.id = tu.user_id) f) faces from markets where ${w} order by (status='open' and deadline > now()) desc, is_example desc, volume_micro desc, created_at desc limit $${params.length - 1} offset $${params.length}`, params);
  return { rows: rows.map((r) => ({ ...r, token: chain.tokenOf(r.mint) })), total: Number(total?.n ?? 0), page, per };
}

export const getMarket = async (slug: string) => { const m = await one<Market>(`select markets.*, (select coalesce(json_agg(json_build_object('a', f.a, 'n', f.n)), '[]'::json) from (select coalesce(u.avatar, 'u:' || u.photo_url, 's:' || substr(md5(u.id::text), 1, 10)) a, upper(left(coalesce(nullif(u.display_name, ''), 'S'), 1)) n from (select user_id, max(created_at) t from trades where trades.market_id = markets.id and user_id is not null group by user_id order by max(created_at) desc limit 5) tu join users u on u.id = tu.user_id) f) faces from markets where slug = $1`, [slug]); return m ? { ...m, token: chain.tokenOf(m.mint) } : m; };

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
  if (action === 'sell') throw new Error('Bets stay in until the verdict.');
  if (m.status !== 'open' || new Date(m.deadline).getTime() <= Date.now()) throw new Error('This question has closed. No more bets.');
  if (amountMicro <= 0n) throw new Error('Pick an amount first.');
  if (amountMicro < BigInt(MIN_BET * chain.MICRO)) throw new Error(`The smallest bet is ${MIN_BET}.`);
  if (Date.now() >= bettingClosesAt(m.created_at, m.deadline)) throw new Error('This question is closed for bets. Betting stops shortly before the deadline, and the referees decide after it.');
  const seat = await seatOf(userId);
  const amountIn = amountMicro;
  const sig = await chain.bet(seat, m.market_pda, side, amountIn);
  const after = amountIn, before = 0n;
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
    const { yes, no } = await chain.position(seat.publicKey, m.market_pda!);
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
  const pos = await chain.position(seat.publicKey, m.market_pda!);
  const winning = m.outcome === 'yes' ? pos.yes : pos.no;
  if (winning <= 0n) throw new Error('You have nothing to collect on this one.');
  const mm = await chain.marketMint(m.market_pda!);
  const before = await chain.tokenBalance(seat.publicKey, mm);
  const sig = await chain.claim(seat, m.market_pda!);
  const after = await chain.tokenBalance(seat.publicKey, mm);
  await q('insert into claims (market_id, user_id, amount, sig) values ($1,$2,$3,$4) on conflict do nothing', [m.id, userId, (after - before).toString(), sig]);
  await q('insert into money_moves(user_id, kind, amount, sig) values ($1,$2,$3,$4)', [userId, 'win', (after - before).toString(), sig]);
  return { sig, amount: (after - before).toString() };
}

export async function latestVerdict(marketId: string) {
  return one<{ id: string; status: string; outcome: string | null; evidence: unknown; votes: unknown; summary: string | null; memo_sig: string | null; resolve_sig: string | null; trace?: unknown; started_at: string; finished_at: string | null }>(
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
  if (st && st.status !== 0) {
    // Already settled in the program (a retry after a crash): the chain is the truth, never run a new verdict.
    const outcome = st.status === 1 ? 'yes' : st.status === 2 ? 'no' : null;
    await q(`update markets set status = $2, outcome = $3 where id = $1`, [m.id, outcome ? 'settled' : 'review', outcome]);
    if (!outcome) await refundAll(m.id).catch((e) => console.error('refund', e));
    return { status: outcome ? 'settled' as const : 'review' as const, outcome, fromChain: true };
  }
  let v: { id: string } | null;
  try {
    await q(`update verdicts set status = 'failed', finished_at = now() where market_id = $1 and status = 'running' and started_at < now() - interval '3 minutes'`, [m.id]);
    v = await one<{ id: string }>(`insert into verdicts (market_id, status) values ($1, 'running') returning id`, [m.id]);
  } catch { return { status: 'deciding' as const }; }
  await q(`update markets set status = 'deciding' where id = $1`, [m.id]);
  broadcast(m.slug, { kind: 'deciding' }).catch(() => {});
  try {
    const T0 = Date.now();
    const evidence = await gatherEvidence(m.question, m.sources, m.slug, m.deadline);
    const readMs = Date.now() - T0;
    const votes = await judge({ ...m, deadline: m.deadline }, evidence);
    const judgedAt = Date.now() - T0;
    const t = tally(votes);
    if (!t.outcome && votes.filter((x) => (x as { error?: string }).error).length >= 2) throw new Error('The referees are busy right now. Try again in a minute.');
    const evHash = (await import('./crypto')).sha256(evidence.map((e) => e.hash).join(','));
    const memoSig = await chain.memo(`faircall:v1 verdict ${m.slug} ${t.outcome ?? 'refund'} agree=${t.agree}/3 rules=${m.rule_hash} evidence=${evHash}`);
    const votesHash = (await import('./crypto')).sha256(JSON.stringify(votes));
    const resolveSig = st && st.status === 0 ? await chain.settleOnChain(m.market_pda, t.outcome ?? 'refund', t.agree, evHash, votesHash) : null;
    const summary = t.outcome ? `${t.agree} of 3 referees answered ${t.outcome === 'yes' ? 'Yes' : 'No'}, each with a quote checked against the page.` : 'The referees did not agree with checked quotes, so nobody wins and everyone gets back what they put in.';
    const writeMs = Date.now() - T0 - judgedAt;
    // Real timings for the trace on the market page: one bar per step, offsets in ms from the start of the run.
    const trace = [
      { step: 'read', label: `Read ${evidence.length} source page${evidence.length === 1 ? '' : 's'}`, start: 0, ms: readMs, ok: evidence.some((e) => !e.flagged) },
      ...votes.map((x) => ({ step: 'referee', label: x.referee, start: readMs, ms: x.ms ?? 0, ok: !x.error && x.answer !== 'unclear' })),
      ...votes.filter((x) => !x.error).map((x) => ({ step: 'check', label: `Quote check ${x.referee.replace(/^Referee /, "")}`, start: readMs + (x.ms ?? 0), ms: Math.max(1, x.checkMs ?? 0), ok: x.quotes.some((qq) => qq.found), note: x.quotes.some((qq) => qq.found) ? undefined : 'quote not on page' })),
      { step: 'solana', label: 'Saved in our program', start: judgedAt, ms: writeMs, ok: !!resolveSig },
    ];
    const stored = evidence.map(({ text: _text, ...e }) => e);
    await q(`update verdicts set status = $2, outcome = $3, evidence = $4::text::jsonb, votes = $5::text::jsonb, summary = $6, memo_sig = $7, resolve_sig = $8, trace = $9::text::jsonb, finished_at = now() where id = $1`,
      [v!.id, t.outcome ? 'decided' : 'review', t.outcome, JSON.stringify(stored), JSON.stringify(votes), summary, memoSig, resolveSig, JSON.stringify(trace)]);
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

/** When the referees cannot agree, nobody wins: the program returns every stake from the market vault. */
export async function refundAll(marketId: string) {
  const m = await one<Market>('select * from markets where id = $1', [marketId]);
  if (!m?.market_pda) return;
  const holders = await q<{ user_id: string }>(
    `select distinct t.user_id from trades t where t.market_id = $1
        and not exists (select 1 from claims c where c.market_id = t.market_id and c.user_id = t.user_id)`, [marketId]);
  for (const h of holders) {
    const seat = await seatOf(h.user_id);
    const pos = await chain.position(seat.publicKey, m.market_pda);
    const back = pos.yes + pos.no;
    if (back <= 0n || pos.claimed) continue;
    // The program itself pays the refund out of the market vault.
    const sig = await chain.claim(seat, m.market_pda);
    await q('insert into claims (market_id, user_id, amount, sig) values ($1,$2,$3,$4) on conflict do nothing', [marketId, h.user_id, back.toString(), sig]);
    await q('insert into money_moves(user_id, kind, amount, sig) values ($1,$2,$3,$4)', [h.user_id, 'refund', back.toString(), sig]);
  }
}
