'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Segmented } from '@/components/motion';
import { ArrowDownLeft, Gift, LogOut, Wallet, KeyRound, ExternalLink, Copy, Trophy, Receipt, Undo2, Ticket } from '@/components/icons';
import { Face } from '@/components/Face';
import { AvatarPicker } from '@/components/AvatarPicker';
import { NeedSignIn } from '@/components/NeedSignIn';
import { Sheet } from '@/components/Sheet';
import { Button, Card, Roll, Empty } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api, dateTime, money, shortAddr } from '@/lib/client/api';
import { explorer } from '@/lib/client/types';
import { USDC_MINT, MUSDC_MINT, CIRCLE_FAUCET, mintExplorer, shortMint } from '@/lib/tokens';
import { useSession } from '@/lib/client/session';

const addrLink = (a: string) => explorer('address', a);
const MOVES: Record<string, { label: string; icon: React.ReactNode; sign: 1 | -1 }> = {
  practice: { label: 'Practice money', icon: <Gift className="size-5" />, sign: 1 },
  welcome: { label: 'Practice money', icon: <Gift className="size-5" />, sign: 1 },
  stake: { label: 'Stake', icon: <Ticket className="size-5" />, sign: -1 },
  claim: { label: 'Winnings', icon: <Trophy className="size-5" />, sign: 1 },
  win: { label: 'Winnings', icon: <Trophy className="size-5" />, sign: 1 },
  refund: { label: 'Refund, no result', icon: <Undo2 className="size-5" />, sign: 1 },
};

export function AccountView() {
  const { me, reload } = useSession();
  const toast = useToast();
  const [sheet, setSheet] = useState<'' | 'face' | 'usdc'>('');
  const [busy, setBusy] = useState('');
  const [rampNote, setRampNote] = useState('');

  async function signOut(everywhere = false) {
    setBusy(everywhere ? 'all' : 'out');
    try { await api('/api/auth/logout', { method: 'POST', json: { everywhere } }); } catch {}
    window.location.href = '/';
  }
  const [pNote, setPNote] = useState('');
  async function practice() {
    setBusy('practice'); setPNote('');
    try {
      const r = await api<{ sig: string | null; source: string }>('/api/practice', { method: 'POST', json: {} });
      setPNote('Added $5 Circle devnet USDC.');
      toast('Practice money added', 'ok', r.sig ? { href: explorer('tx', r.sig), label: 'View receipt' } : undefined); await reload();
    } catch (e) { setPNote(e instanceof Error ? e.message : 'Could not send practice money. Try again.'); }
    finally { setBusy(''); }
  }
  useEffect(() => { if (new URLSearchParams(window.location.search).get('add')) setSheet('usdc'); }, []);
  const copy = async (s: string) => { try { await navigator.clipboard.writeText(s); toast('Copied'); } catch {} };

  return (
    <NeedSignIn next="/account" why="Sign in to see your balance, your wallet and your history.">
      {me ? (
        <div className="mx-auto max-w-[1060px] lg:grid lg:grid-cols-[150px_minmax(0,1fr)] lg:gap-10">
          {/* Anuar Diusembaev's site: a left index with dash bullets, a floating identity pill, and a near-black bento of rounded tiles. */}
          <nav className="hidden pt-44 lg:block" aria-label="On this page">
            <ul className="space-y-4 text-[13px] text-[#8a8a94]">{[['#bal', 'Balance', true], ['#act', 'Activity'], ['#safe', 'Safety'], ['#look', 'Look']].map(([h, l, on]) => <li key={h as string}><a href={h as string} className={on ? 'flex items-center gap-3 text-white' : 'flex items-center gap-3 hover:text-white'}><span className={on ? 'h-px w-6 bg-white' : 'h-px w-2 bg-[#5a5a64]'} />{l as string}</a></li>)}</ul>
          </nav>
          <div className="min-w-0">
            <div className="mx-auto mb-8 flex w-fit max-w-full items-center gap-3 rounded-full bg-[#141416] py-1.5 pl-1.5 pr-1.5 ring-1 ring-white/[.06]">
              <button type="button" onClick={() => setSheet('face')} aria-label="Change your picture" className="rounded-full"><Face value={me.user.avatar} seed={me.user.id} size={32} /></button>
              <h1 className="min-w-0 truncate text-[13.5px] font-medium text-white">{me.user.name || 'You'}</h1>
              <span className="hidden text-[13px] text-[#8a8a94] sm:inline">Accra <Clock24 /></span>
              <button onClick={() => signOut()} className="rounded-full bg-[#4ade80] px-3.5 py-1.5 text-[13px] font-semibold text-black">{busy === 'out' ? '…' : 'Sign out'}</button>
            </div>
            <div id="bal" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr] lg:grid-rows-[auto_auto]">
              <div className="an-tile relative min-h-[300px] overflow-hidden lg:row-span-2">
                <div className="me-glow absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_30%,#2b2b33,transparent_70%)]" />
                <p className="absolute inset-x-0 top-[14%] text-center font-[family-name:var(--font-archivo)] text-[150px] font-extrabold leading-none text-white/[.06]" aria-hidden>{(me.user.name || me.user.email || 'Y')[0]!.toUpperCase()}</p>
                <div className="absolute left-1/2 top-[16%] -translate-x-1/2"><button type="button" onClick={() => setSheet('face')} aria-label="Change your picture" className="group relative block rounded-full"><Face value={me.user.avatar} seed={me.user.id} size={112} className="ring-4 ring-white/10 drop-shadow-[0_20px_40px_rgb(0_0_0/.6)]" /><span className="on-art absolute -bottom-1 -right-1 inline-flex h-8 items-center rounded-full bg-white px-3 text-[12.5px] font-semibold text-black shadow-lg">Change</span></button></div>
                <div className="absolute inset-x-5 bottom-5">
                  <p className="truncate text-[24px] font-medium text-white">{me.user.name || 'You'}</p>
                  <p className="mt-0.5 truncate text-[13px] text-[#8a8a94]">{me.user.email ?? 'Signed in'}</p>
                  <p className="mt-3 inline-flex items-center gap-2 on-art rounded-[10px] bg-[#1f1f22] px-3 py-1.5 text-[13px] text-[#4ade80] ring-1 ring-white/[.06]"><i className="size-1.5 rounded-full bg-[#4ade80]" />#{me.signsWith === 'solflare' ? 'Solflare' : me.user.provider === 'google' ? 'Google' : me.user.provider === 'email' ? 'Email' : 'Pollar'}SignIn</p>
                </div>
              </div>
              <div className="an-tile p-6">
                <p className="text-[11px] tracking-[.12em] text-[#8a8a94]">BALANCES</p>
                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-3"><img src="/tokens/usdc.svg" alt="" className="size-9 shrink-0" /><div className="min-w-0 flex-1"><p className="num whitespace-nowrap text-[26px] font-medium leading-none tracking-[-0.03em] text-white"><Roll value={money(me.balance)} /> <span className="text-[15px] text-[#a1a1aa]">USDC</span></p>
                    <p className="mt-1.5 font-mono text-[11.5px] text-[#a1a1aa]"><a href={mintExplorer(USDC_MINT)} target="_blank" rel="noreferrer" className="hover:text-white">{shortMint(USDC_MINT)}</a> · Circle devnet</p>
                  </div><button onClick={() => setSheet('usdc')} className="h-8 shrink-0 rounded-full bg-white/10 px-3 text-[12.5px] font-semibold text-white">Add</button></div>
                </div>
                {me.musdcBalance && me.musdcBalance !== '0' ? <p className="mt-3 text-[12.5px] text-[#a1a1aa]">Older tickets still pay out in pm-AMM practice USDC ({shortMint(MUSDC_MINT)}): ${money(me.musdcBalance)}</p> : null}
              </div>
              <div className="an-tile relative min-h-[190px] overflow-hidden p-6">
                <div className="me-map absolute inset-0 opacity-50 [background-image:linear-gradient(115deg,transparent_48%,#2a2a30_49%,#2a2a30_51%,transparent_52%),linear-gradient(25deg,transparent_48%,#232328_49%,#232328_51%,transparent_52%)] [background-size:90px_70px,60px_80px]" aria-hidden />
                <p className="relative text-[11px] tracking-[.12em] text-[#8a8a94]">{me.signsWith === 'solflare' ? 'SOLFLARE WALLET' : 'TICKET WALLET'}</p>
                <div className="relative mt-10 flex flex-wrap items-center gap-2">
                  <i className="size-2.5 rounded-full bg-[#4ade80] shadow-[0_0_0_4px_rgb(74_222_128/.2),0_0_14px_#4ade80]" />
                  <button onClick={() => copy(me.user.wallet ?? me.user.seat)} className="inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2.5 py-1 font-mono text-[12.5px] text-white">{shortAddr(me.user.wallet ?? me.user.seat)}<Copy className="size-3.5" glow={false} /></button>
                  <span className="num ml-auto text-[18px] font-medium text-white">${money(me.balance)}</span>
                </div>
                <p className="relative mt-4 text-[13px] leading-relaxed text-[#a1a1aa]">{me.signsWith === 'solflare' ? 'Your own wallet. You sign every stake in Solflare.' : 'Held for you and encrypted on our server. We pay every fee.'}</p>
              </div>
              <div id="add" className="an-tile p-6">
                <p className="text-[11px] tracking-[.12em] text-[#8a8a94]">PRACTICE MONEY</p>
                <p className="mt-6 text-[14.5px] leading-relaxed text-[#c4c4cc]">Stakes use Circle devnet USDC. Every account can get $5 of practice money once from Ticket&apos;s treasury.</p>
                <div className="mt-4 grid grid-cols-5 gap-2">
                  {[[ArrowDownLeft, 'Get practice money', () => setSheet('usdc'), false], [Ticket, 'My tickets', () => { window.location.href = '/tickets'; }, false], [Receipt, 'Activity', () => document.getElementById('act')?.scrollIntoView({ behavior: 'smooth' }), false], [Wallet, 'Wallet on Solana', () => window.open(addrLink(me.user.wallet ?? me.user.seat), '_blank', 'noopener'), false], [ExternalLink, 'Open Now', () => { window.location.href = '/now'; }, false]].map(([Ic, l, fn, dis], i) => { const C = Ic as typeof Gift; return <button key={i} title={l as string} aria-label={l as string} disabled={dis as boolean} onClick={fn as () => void} className="fci-tile !size-auto aspect-square !rounded-[12px] disabled:opacity-40"><C className="size-5" /></button>; })}
                </div>
                <button onClick={() => setSheet('usdc')} className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-semibold text-black"><Gift className="size-4" glow={false} />Get practice money</button>
              </div>
              <div className="an-tile p-6">
                <p className="text-[11px] tracking-[.12em] text-[#8a8a94]">HISTORY</p>
                <p className="mt-6 flex items-baseline gap-3 text-white"><span className="num text-[52px] font-medium leading-none">{me.moves.length}</span><span className="text-[19px] leading-tight">money<br />moves</span></p>
                <p className="mt-3 text-[13.5px] text-[#a1a1aa]">Member since {new Date(me.user.since).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                <p className="mt-1 text-[13.5px] text-[#a1a1aa]">Signed in on {me.activeSessions} {me.activeSessions === 1 ? 'device' : 'devices'}</p>
                <div className="mt-5 flex gap-2"><Link href="/tickets" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-medium text-black"><Ticket className="size-4" glow={false} />My tickets</Link><button onClick={() => signOut(true)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1f1f22] px-4 text-[13.5px] text-white ring-1 ring-white/[.08]">{busy === 'all' ? '…' : 'Sign out everywhere'}</button></div>
              </div>
            </div>
          <div id="act" />
          <Card className="an-tile mt-3 p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-[17px] font-semibold"><Receipt className="size-5 text-accent" aria-hidden />Activity</h2>
            {me.moves.length === 0 ? <Empty bare icon={<Receipt className="size-8" glow={false} />} title="Nothing yet" text="Get your practice money and it shows up here." /> : (
              <ul className="divide-y divide-line">
                {me.moves.map((mv, i) => {
                  const k = MOVES[mv.kind] ?? { label: mv.kind, icon: <Receipt className="size-5" />, sign: 1 as const };
                  return (
                    <li key={i} className="flex items-center gap-3 py-3">
                      <span className={`grid size-10 place-items-center rounded-full ${k.sign > 0 ? 'bg-yes-soft text-yes' : 'bg-raised text-ink-2'}`} aria-hidden>{k.icon}</span>
                      <div className="min-w-0 flex-1"><p className="text-[15px] font-medium">{k.label}</p><p className="text-[13px] text-muted">{dateTime(mv.created_at)}</p></div>
                      <p className={`num text-[15px] font-semibold ${k.sign > 0 ? 'text-yes' : ''}`}>{k.sign > 0 ? '+' : '−'}${money(mv.amount)}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="an-tile mt-3 p-5 sm:p-6" ><span id="safe" />
            <h2 className="mb-2 flex items-center gap-2 text-[17px] font-semibold"><KeyRound className="size-5 text-accent" aria-hidden />How your account is kept safe</h2>
            <ul className="space-y-2 text-[14px] leading-relaxed text-muted">
              <li>You sign in with Pollar or Solflare. We never see your password.</li>
              <li>{me.signsWith === 'solflare' ? 'Your Solflare wallet is yours. You sign every stake yourself and we never hold its key.' : 'Your Ticket wallet is a Solana account we hold for you, encrypted on our server, so it follows you to any device. Practice money only.'}</li>
              <li>Your session lives in a secure cookie, and sign out everywhere ends it on every device.</li>
              <li>Ticket is not audited. Use practice money only.</li>
            </ul>
            <a href={addrLink(me.user.wallet ?? me.user.seat)} target="_blank" rel="noreferrer noopener" className="mt-3 inline-flex h-10 items-center gap-1.5 text-[14px] font-semibold text-accent hover:underline">See your wallet on Solana<ExternalLink className="size-4" aria-hidden /></a>
          </Card>

          <Card className="an-tile mt-3 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:p-6"><span id="look" />
            <div className="flex-1"><h2 className="text-[17px] font-semibold">Look</h2><p className="mt-0.5 text-[14px] text-muted">Saved on this device.</p></div>
            <LookSwitch />
          </Card>

          <Button variant="ghost" full className="mt-6" busy={busy === 'out'} onClick={() => signOut()}><LogOut className="size-5" aria-hidden />Sign out</Button>
          <nav aria-label="Legal" className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px] text-muted"><Link href="/terms" className="hover:text-ink">Terms</Link><Link href="/privacy" className="hover:text-ink">Privacy</Link><Link href="/disclaimer" className="hover:text-ink">Risk notice</Link></nav>
          </div>

          <Sheet open={!!sheet} onClose={() => setSheet('')} title={sheet === 'face' ? 'Your picture' : 'Practice money'}>
            {sheet === 'face' ? <AvatarPicker current={me.user.avatar} hasPhoto={me.user.hasPhoto} onSaved={reload} /> : (
              <div>
                <div className="flex items-center gap-3"><img src="/tokens/usdc.svg" alt="" className="size-12" /><p className="text-[14px] leading-relaxed text-muted">Get $5 of Circle devnet USDC in your wallet, once per account, from Ticket&apos;s treasury. No cash value. If the treasury is low, use the official faucet at <a href={CIRCLE_FAUCET} target="_blank" rel="noreferrer" className="underline hover:text-ink">faucet.circle.com</a>.</p></div>
                {me.practiceFunded ? <p className="mt-5 text-[14px] text-muted">You already got your practice money.</p> : (
                  <button disabled={busy === 'practice'} onClick={practice} className="press mt-5 flex h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-page disabled:opacity-50">{busy === 'practice' ? 'Sending…' : 'Get $5 practice money'}</button>
                )}
                {pNote ? <p className="mt-3 text-[13px] leading-relaxed text-muted" role="status">{pNote}</p> : null}
              </div>
            )}
          </Sheet>
        </div>
      ) : null}
    </NeedSignIn>
  );
}

function LookSwitch() {
  const [t, setT] = useState<'dark' | 'light'>('dark');
  useEffect(() => { setT(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'); }, []);
  const set = (n: 'dark' | 'light') => { document.documentElement.dataset.theme = n; document.cookie = `ticket_theme=${n}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`; setT(n); };
  return <Segmented id="look" value={t} onChange={set} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} />;
}

function Clock24() {
  const [t, setT] = useState('');
  useEffect(() => { const f = () => setT(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Accra' })); f(); const i = setInterval(f, 30000); return () => clearInterval(i); }, []);
  return <b className="font-medium text-white">{t}</b>;
}
