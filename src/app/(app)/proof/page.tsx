'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ShieldCheck, ExternalLink, Lock, Gavel, CheckCircle2, XCircle, Scale } from 'lucide-react';
import { PageTitle } from '@/components/AppShell';
import { Button, Empty, ErrorBox, Skeleton, Pill } from '@/components/ui';
import { dateTime, useApi } from '@/lib/client/api';

type Row = { slug: string; question: string; category: string; outcome: string | null; status: string; summary: string | null; finished_at: string | null; rule_hash: string; is_example: boolean; links: { lock: string | null; memo: string | null; resolve: string | null } };
type Data = { rows: Row[]; more: boolean; page: number; stats: { markets: string; verdicts: string; locks: string } };

const Receipt = ({ href, icon, label }: { href: string | null; icon: React.ReactNode; label: string }) => href ? (
  <a href={href} target="_blank" rel="noreferrer noopener" className="press inline-flex h-10 items-center gap-1.5 rounded-full bg-sky-50 px-3.5 text-[14px] font-medium text-ink-2">{icon}{label}<ExternalLink className="size-3.5 text-faint" aria-hidden /></a>
) : null;

export default function Proof() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Data>(`/api/proof?page=${page}`);
  return (
    <div>
      <PageTitle title="Proof" sub="Every verdict, with the receipts on Solana. Check the referee yourself." />
      <div className="mb-6 grid grid-cols-3 gap-3">
        {[{ k: 'locks', l: 'Rules locked' }, { k: 'verdicts', l: 'Verdicts' }, { k: 'markets', l: 'Markets' }].map(({ k, l }) => (
          <div key={k} className="card p-4 sm:p-5">
            <p className="num text-[26px] font-semibold tracking-[-0.02em] sm:text-[32px]">{data ? data.stats[k as keyof Data['stats']] : <span className="skeleton inline-block h-8 w-10" />}</p>
            <p className="text-[13px] text-muted sm:text-[14px]">{l}</p>
          </div>
        ))}
      </div>
      <div className="card mb-6 flex items-start gap-4 p-5">
        <ShieldCheck className="mt-0.5 size-6 shrink-0 text-accent" aria-hidden />
        <p className="text-[15px] leading-relaxed text-ink-2">How the referee stays honest: the rules are fingerprinted on Solana before the first bet. Three separate AI referees read the source pages. A vote only counts if its quote really is on the page. Two of three must agree. If they cannot, nobody wins and everyone gets their money back.</p>
      </div>
      {error && !data ? <ErrorBox message={error.message} onRetry={reload} /> : loading && !data ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36 w-full rounded-[24px]" />)}</div>
      ) : !data?.rows.length ? (
        <Empty icon={<Gavel className="size-7" />} title="No verdicts yet" text="When a question closes and the referee decides, its receipts appear here." />
      ) : (
        <>
          <ol className="space-y-3">
            {data.rows.map((r) => (
              <li key={r.slug} className="card p-5">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {r.outcome === 'yes' ? <Pill tone="yes"><CheckCircle2 className="size-3.5" aria-hidden />Yes</Pill> : r.outcome === 'no' ? <Pill tone="no"><XCircle className="size-3.5" aria-hidden />No</Pill> : <Pill tone="warn"><Scale className="size-3.5" aria-hidden />Review</Pill>}
                  <span className="text-[13px] font-medium text-muted">{r.category}{r.finished_at ? ` · ${dateTime(r.finished_at)}` : ''}</span>
                  {r.is_example ? <Pill tone="accent">Example</Pill> : null}
                </div>
                <Link href={`/markets/${r.slug}`} className="break-anywhere block text-[17px] font-semibold leading-snug hover:text-accent">{r.question}</Link>
                {r.summary ? <p className="mt-1.5 text-[15px] text-muted">{r.summary}</p> : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Receipt href={r.links.lock} icon={<Lock className="size-4" aria-hidden />} label="Rules lock" />
                  <Receipt href={r.links.memo} icon={<Gavel className="size-4" aria-hidden />} label="Verdict" />
                  <Receipt href={r.links.resolve} icon={<CheckCircle2 className="size-4" aria-hidden />} label="Verdict in program" />
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex justify-center gap-2">
            {page > 1 ? <Button variant="ghost" onClick={() => setPage(page - 1)}>Newer</Button> : null}
            {data.more ? <Button variant="ghost" onClick={() => setPage(page + 1)}>Older</Button> : null}
          </div>
        </>
      )}
    </div>
  );
}
