import { CheckCircle2, XCircle, HelpCircle, Globe, CalendarClock, Fingerprint, ExternalLink } from '@/components/icons';
import { LockedSeal } from '@/components/ui';
import { dateTime } from '@/lib/client/api';

type R = { yes_means: string; no_means: string; unclear_rule: string; sources: { name: string; url: string }[]; deadline?: string; rule_hash?: string; text?: string };

export function RuleCardView({ r, lockLink }: { r: R; lockLink?: string | null }) {
  const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
  return (
    <section className="card p-5 sm:p-6" aria-labelledby="rules-h">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="rules-h" className="text-[18px] font-semibold">The rules</h2>
        {r.rule_hash ? <LockedSeal /> : null}
      </div>
      <ul className="space-y-3.5">
        <li className="flex gap-3"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-yes" aria-hidden /><p className="text-[15px] leading-relaxed"><b className="font-semibold">Yes means</b> {r.yes_means}</p></li>
        <li className="flex gap-3"><XCircle className="mt-0.5 size-5 shrink-0 text-no" aria-hidden /><p className="text-[15px] leading-relaxed"><b className="font-semibold">No means</b> {r.no_means}</p></li>
        <li className="flex gap-3"><HelpCircle className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden /><p className="text-[15px] leading-relaxed"><b className="font-semibold">If there is no result</b> {r.unclear_rule}</p></li>
        {r.deadline ? <li className="flex gap-3"><CalendarClock className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden /><p className="text-[15px] leading-relaxed"><b className="font-semibold">Result at</b> {dateTime(r.deadline)}</p></li> : null}
      </ul>
      {r.text ? <p className="mt-4 rounded-2xl bg-well p-3.5 text-[13.5px] leading-relaxed text-ink-2 [overflow-wrap:anywhere]"><b className="font-semibold text-ink">Full rule</b> {r.text}</p> : null}
      <h3 className="mb-2.5 mt-5 text-[14px] font-semibold text-muted">Where the result comes from</h3>
      <ul className="space-y-2">
        {r.sources.map((s) => (
          <li key={s.url || s.name}>
            <a href={s.url.startsWith("http") ? s.url : undefined} target="_blank" rel="noreferrer noopener" className="press flex min-h-12 items-center gap-3 rounded-2xl bg-sky-50 px-3.5 py-2.5">
              <Globe className="size-5 shrink-0 text-accent" aria-hidden />
              <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-medium">{s.name || host(s.url)}</span><span className="block truncate text-[13px] text-muted">{host(s.url)}</span></span>
              <ExternalLink className="size-4 shrink-0 text-faint" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      {r.rule_hash ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-dashed border-line-2 p-3.5">
          <Fingerprint className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
          <div className="min-w-0 text-[13px] leading-relaxed text-muted">
            This rule was written to Solana before the first stake. Their fingerprint is <span className="break-anywhere font-mono text-ink-2">{r.rule_hash.slice(0, 16)}</span>.
            {lockLink ? <> <a className="font-semibold text-accent underline-offset-2 hover:underline" href={lockLink} target="_blank" rel="noreferrer noopener">See the lock on Solana</a></> : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
