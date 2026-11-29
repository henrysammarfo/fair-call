'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Segmented } from '@/components/motion';
import { usePollar } from '@pollar/react';
import { ArrowDownLeft, ArrowUpRight, Gift, LogOut, Wallet, Landmark, KeyRound, ExternalLink, Copy, Trophy, Receipt, Undo2 } from '@/components/icons';
import { Face } from '@/components/Face';
import { AvatarPicker } from '@/components/AvatarPicker';
import { NeedSignIn } from '@/components/NeedSignIn';
import { Sheet } from '@/components/Sheet';
import { Button, Card, Roll, Pill } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { api, dateTime, money, shortAddr } from '@/lib/client/api';
import { useSession } from '@/lib/client/session';

const MINT = process.env.NEXT_PUBLIC_PUSD_MINT ?? '';
const CLUSTER = process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? 'devnet';
const addrLink = (a: string) => `https://explorer.solana.com/address/${a}?cluster=${CLUSTER === 'localnet' ? 'custom&customUrl=http%3A%2F%2F127.0.0.1%3A8899' : CLUSTER}`;
const MOVES: Record<string, { label: string; icon: React.ReactNode; sign: 1 | -1 }> = {
  welcome: { label: 'Welcome gift', icon: <Gift className="size-5" />, sign: 1 },
  pollar_in: { label: 'Added from Pollar wallet', icon: <ArrowDownLeft className="size-5" />, sign: 1 },
  cash_out: { label: 'Sent to Pollar wallet', icon: <ArrowUpRight className="size-5" />, sign: -1 },
  win: { label: 'Winnings', icon: <Trophy className="size-5" />, sign: 1 },
  refund: { label: 'Refund, no clear answer', icon: <Undo2 className="size-5" />, sign: 1 },
};

function PollarMark() {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7b5cff]/15 px-2.5 py-1 text-[12px] font-semibold text-[#a993ff]"><span className="size-2 rounded-full bg-[#7b5cff]" aria-hidden />Pollar</span>;
}

export function MeView() {
  const { me, reload } = useSession();
  const pollar = usePollar();
  const toast = useToast();
  const [sheet, setSheet] = useState<'' | 'in' | 'out' | 'face' | 'usdc' | 'fcall'>('');
  const [amt, setAmt] = useState('10');
  const [busy, setBusy] = useState('');
  const [rampNote, setRampNote] = useState('');

  async function signOut() {
    setBusy('out');
    try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
    try { pollar.logout(); } catch {}
    window.location.href = '/';
  }
  async function cashOut() {
    setBusy('cash');
    try { await api('/api/money/cashout', { method: 'POST', json: { amount: Number(amt) } }); toast(`Sent $${amt} to your Pollar wallet`); setSheet(''); await reload(); }
    catch (e) { toast((e as Error).message, 'bad'); } finally { setBusy(''); }
  }
  // Pollar lists the cash routes our app has turned on. If none fits, say so in plain words instead of opening an empty window.
  const [fcNote, setFcNote] = useState('');
  async function getFcall() {
    setBusy('fcall'); setFcNote('');
    try {
      const r = await api<{ explorer: string }>('/api/faucet/fcall', { method: 'POST', json: {} });
      setFcNote('100 FCALL sent. It is in your balance now.'); toast('100 FCALL added', 'ok', { href: r.explorer, label: 'View receipt' }); await reload();
    } catch (e) { setFcNote(e instanceof Error ? e.message : 'Could not send FCALL. Try again.'); }
    finally { setBusy(''); }
  }
  useEffect(() => { const a = new URLSearchParams(window.location.search).get('add'); if (a === 'fcall' || a === 'usdc') setSheet(a); }, []);
  async function seeQuote() {
    setBusy('quote'); setRampNote('');
    try {
      const client = pollar.getClient() as unknown as { getRampRoutes?: (d: 'ONRAMP' | 'OFFRAMP') => Promise<{ routes?: unknown[] }> };
      const routes = client.getRampRoutes ? await client.getRampRoutes('ONRAMP').then((r) => r?.routes ?? []).catch(() => null) : null;
      if (routes && routes.length === 0) { setRampNote('Pollar has no USDC route open for your account right now. Nothing was charged. Try again in a few minutes.'); return; }
      pollar.openRampModal();
    } catch { setRampNote('Pollar quotes are not available right now. Nothing was charged. Try again later.'); } finally { setBusy(''); }
  }
  async function addFromPollar() {
    if (!me) return;
    if (!me.user.pollarWallet) { toast('Your Pollar wallet is not ready for this yet. Your Fair Call balance still works for every bet.', 'bad'); return; }
    setBusy('add');
    try {
      if (!pollar.isAuthenticated) throw new Error('Your Pollar session ended. Sign out and in again to use your Pollar wallet.');
      const out = await pollar.sendPayment({ chain: 'SOLANA', destination: me.user.seat, amount: String(Math.round(Number(amt) * 1e6)), mint: MINT });
      if (!('hash' in out)) throw new Error('Pollar needs another approval for this move.');
      await new Promise((r) => setTimeout(r, 2500));
      await api('/api/money/pollar-in', { method: 'POST', json: { sig: out.hash } });
      toast(`Added $${amt} from your Pollar wallet`); setSheet(''); await reload();
    } catch (e) { toast((e as Error).message || 'Pollar could not send that. Try again.', 'bad'); } finally { setBusy(''); }
  }
  const copy = async (s: string) => { try { await navigator.clipboard.writeText(s); toast('Copied'); } catch {} };

  return (
    <NeedSignIn next="/me" why="Sign in to see your balance, your Pollar wallet and your history.">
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
              <button onClick={signOut} className="rounded-full bg-[#4ade80] px-3.5 py-1.5 text-[13px] font-semibold text-black">{busy === 'out' ? '…' : 'Sign out'}</button>
            </div>
            <div id="bal" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr] lg:grid-rows-[auto_auto]">
              <div className="an-tile relative min-h-[300px] overflow-hidden lg:row-span-2">
                <div className="me-glow absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_30%,#2b2b33,transparent_70%)]" />
                <p className="absolute inset-x-0 top-[14%] text-center font-[family-name:var(--font-archivo)] text-[150px] font-extrabold leading-none text-white/[.06]" aria-hidden>{(me.user.name || me.user.email || 'Y')[0]!.toUpperCase()}</p>
                <div className="absolute left-1/2 top-[16%] -translate-x-1/2"><button type="button" onClick={() => setSheet('face')} aria-label="Change your picture" className="group relative block rounded-full"><Face value={me.user.avatar} seed={me.user.id} size={112} className="ring-4 ring-white/10 drop-shadow-[0_20px_40px_rgb(0_0_0/.6)]" /><span className="on-art absolute -bottom-1 -right-1 inline-flex h-8 items-center rounded-full bg-white px-3 text-[12.5px] font-semibold text-black shadow-lg">Change</span></button></div>
                <div className="absolute inset-x-5 bottom-5">
                  <p className="truncate text-[24px] font-medium text-white">{me.user.name || 'You'}</p>
                  <p className="mt-0.5 truncate text-[13px] text-[#8a8a94]">{me.user.email ?? 'Signed in'}</p>
                  <p className="mt-3 inline-flex items-center gap-2 on-art rounded-[10px] bg-[#1f1f22] px-3 py-1.5 text-[13px] text-[#4ade80] ring-1 ring-white/[.06]"><i className="size-1.5 rounded-full bg-[#4ade80]" />#{me.user.provider === 'google' ? 'Google' : me.user.provider === 'email' ? 'Email' : 'Pollar'}SignIn</p>
                </div>
              </div>
              <div className="an-tile p-6">
                <p className="text-[11px] tracking-[.12em] text-[#8a8a94]">BALANCES</p>
                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-3"><img src="/tokens/usdc.svg" alt="" className="size-9 shrink-0" /><div className="min-w-0 flex-1"><p className="num whitespace-nowrap text-[26px] font-medium leading-none tracking-[-0.03em] text-white"><Roll value={money(me.balance)} /> <span className="text-[15px] text-[#a1a1aa]">USDC</span></p><p className="mt-1 text-[12.5px] text-[#a1a1aa]">Circle devnet</p></div><button onClick={() => setSheet('usdc')} className="h-8 shrink-0 rounded-full bg-white/10 px-3 text-[12.5px] font-semibold text-white">Add</button></div>
                  <div className="flex items-center gap-3"><img src="/tokens/fcall.png" alt="" className="size-9 shrink-0" /><div className="min-w-0 flex-1"><p className="num whitespace-nowrap text-[26px] font-medium leading-none tracking-[-0.03em] text-white"><Roll value={money(me.fcall ?? '0')} /> <span className="text-[15px] text-[#a1a1aa]">FCALL</span></p><p className="mt-1 text-[12.5px] text-[#a1a1aa]">Fair Call token</p></div><button onClick={() => setSheet('fcall')} className="h-8 shrink-0 rounded-full bg-white/10 px-3 text-[12.5px] font-semibold text-white">Get</button></div>
                </div>
                <p className="mt-4 text-[12.5px] text-[#a1a1aa]">Both are devnet test tokens with no cash value.</p>
              </div>
              <div className="an-tile relative min-h-[190px] overflow-hidden p-6">
                <div className="me-map absolute inset-0 opacity-50 [background-image:linear-gradient(115deg,transparent_48%,#2a2a30_49%,#2a2a30_51%,transparent_52%),linear-gradient(25deg,transparent_48%,#232328_49%,#232328_51%,transparent_52%)] [background-size:90px_70px,60px_80px]" aria-hidden />
                <p className="relative text-[11px] tracking-[.12em] text-[#8a8a94]">POLLAR WALLET</p>
                {me.user.pollarWallet ? (
                  <div className="relative mt-10 flex flex-wrap items-center gap-2">
                    <i className="size-2.5 rounded-full bg-[#4ade80] shadow-[0_0_0_4px_rgb(74_222_128/.2),0_0_14px_#4ade80]" />
                    <button onClick={() => copy(me.user.pollarWallet!)} className="inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2.5 py-1 font-mono text-[12.5px] text-white">{shortAddr(me.user.pollarWallet)}<Copy className="size-3.5" glow={false} /></button>
                    <span className="num ml-auto text-[18px] font-medium text-white">${me.pollarBalance ? money(me.pollarBalance) : '0.00'}</span>
                  </div>
                ) : <p className="relative mt-8 text-[14px] leading-relaxed text-[#a1a1aa]">This account has no Pollar wallet yet. Sign in with Google or email through Pollar and your wallet shows here. Bets use your USDC and FCALL balances, so everything still works.</p>}
              </div>
              <div id="add" className="an-tile p-6">
                <p className="text-[11px] tracking-[.12em] text-[#8a8a94]">MOVE MONEY</p>
                <p className="mt-6 text-[14.5px] leading-relaxed text-[#c4c4cc]">Bets use USDC (Circle devnet). Get more free from Circle&apos;s faucet, or move it between Fair Call and your Pollar wallet.</p>
                <div className="mt-4 grid grid-cols-5 gap-2">
                  {[[ArrowDownLeft, 'Add money', () => setSheet('in'), false], [ArrowUpRight, 'Send money', () => setSheet('out'), !me.user.pollarWallet], [Landmark, 'Add USDC', () => setSheet('usdc'), false], [Receipt, 'Activity', () => document.getElementById('act')?.scrollIntoView({ behavior: 'smooth' }), false], [ExternalLink, 'Balance account on Solana', () => window.open(addrLink(me.user.seat), '_blank', 'noopener'), false]].map(([Ic, l, fn, dis], i) => { const C = Ic as typeof Gift; return <button key={i} title={l as string} aria-label={l as string} disabled={dis as boolean} onClick={fn as () => void} className="fci-tile !size-auto aspect-square !rounded-[12px] disabled:opacity-40"><C className="size-5" /></button>; })}
                </div>
                <button onClick={() => setSheet('usdc')} className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-semibold text-black"><Landmark className="size-4" glow={false} />Add USDC</button>
                {rampNote ? <p className="mt-3 text-[12.5px] leading-relaxed text-[#a1a1aa]" role="status">{rampNote}</p> : null}
              </div>
              <div className="an-tile p-6">
                <p className="text-[11px] tracking-[.12em] text-[#8a8a94]">HISTORY</p>
                <p className="mt-6 flex items-baseline gap-3 text-white"><span className="num text-[52px] font-medium leading-none">{me.moves.length}</span><span className="text-[19px] leading-tight">money<br />moves</span></p>
                <p className="mt-3 text-[13.5px] text-[#a1a1aa]">Member since {new Date(me.user.since).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                <div className="mt-5 flex gap-2"><button onClick={() => setSheet('in')} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-medium text-black"><ArrowDownLeft className="size-4" glow={false} />Add money</button><button onClick={() => setSheet('out')} disabled={!me.user.pollarWallet} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1f1f22] px-4 text-[13.5px] text-white ring-1 ring-white/[.08] disabled:opacity-40">Send<ArrowUpRight className="size-3.5" glow={false} /></button></div>
              </div>
            </div>
          <div id="act" />
          <Card className="an-tile mt-3 p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-[17px] font-semibold"><Receipt className="size-5 text-accent" aria-hidden />Activity</h2>
            {me.moves.length === 0 ? <p className="text-[15px] text-muted">Nothing yet. Your welcome gift shows up here in a few seconds.</p> : (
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
              <li>You sign in with Pollar. We never see your password.</li>
              <li>Your Fair Call balance lives in a Solana account we hold for you, locked with strong encryption on our server, so it follows you to any device. This is play money only.</li>
              <li>Your Pollar wallet is yours. Pollar keeps its key, not us.</li>
            </ul>
            <a href={addrLink(me.user.seat)} target="_blank" rel="noreferrer noopener" className="mt-3 inline-flex h-10 items-center gap-1.5 text-[14px] font-semibold text-accent hover:underline">See your balance account on Solana<ExternalLink className="size-4" aria-hidden /></a>
          </Card>

          <Card className="an-tile mt-3 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:p-6"><span id="look" />
            <div className="flex-1"><h2 className="text-[17px] font-semibold">Look</h2><p className="mt-0.5 text-[14px] text-muted">Saved on this device.</p></div>
            <LookSwitch />
          </Card>

          <Button variant="ghost" full className="mt-6" busy={busy === 'out'} onClick={signOut}><LogOut className="size-5" aria-hidden />Sign out</Button>
          <nav aria-label="Legal" className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px] text-muted"><Link href="/terms" className="hover:text-ink">Terms</Link><Link href="/privacy" className="hover:text-ink">Privacy</Link><Link href="/disclaimer" className="hover:text-ink">Test money, not gambling</Link></nav>
          </div>

          <Sheet open={!!sheet} onClose={() => setSheet('')} title={sheet === 'face' ? 'Your picture' : sheet === 'usdc' ? 'Add USDC (Circle devnet)' : sheet === 'fcall' ? 'Get free FCALL' : sheet === 'in' ? 'Add money' : 'Send to your Pollar wallet'}>
            {sheet === 'face' ? <AvatarPicker current={me.user.avatar} hasPhoto={me.user.hasPhoto} onSaved={reload} /> : sheet === 'fcall' ? (
              <div>
                <div className="flex items-center gap-3"><img src="/tokens/fcall.png" alt="" className="size-12" /><p className="text-[14px] leading-relaxed text-muted">FCALL is Fair Call&apos;s own devnet token. Get 100 FCALL free once every 24 hours for each account and wallet. No cash value.</p></div>
                <button disabled={busy === 'fcall'} onClick={getFcall} className="press mt-5 flex h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-page disabled:opacity-50">{busy === 'fcall' ? 'Sending…' : 'Get 100 FCALL'}</button>
                {fcNote ? <p className="mt-3 text-[13px] leading-relaxed text-muted" role="status">{fcNote}</p> : null}
              </div>
            ) : sheet === 'usdc' ? (
              <div>
                <p className="text-[14px] leading-relaxed text-muted">Circle gives free devnet USDC. Copy your Fair Call address, open Circle&apos;s faucet, pick USDC and Solana Devnet, paste it and press Send. It arrives in seconds.</p>
                <div className="mt-4 flex items-center gap-2 rounded-[14px] bg-well p-3"><span className="min-w-0 flex-1 break-all font-mono text-[13px]">{me.user.seat}</span><button onClick={() => copy(me.user.seat)} className="press h-9 shrink-0 rounded-full bg-raised px-3.5 text-[13px] font-semibold">Copy</button></div>
                <a href="https://faucet.circle.com" target="_blank" rel="noreferrer noopener" className="press mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-semibold text-page">Open Circle&apos;s faucet<ExternalLink className="size-4" aria-hidden /></a>
                <p className="mt-3 text-[12.5px] text-muted">Token: USDC, mint 4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU on Solana devnet. Test money with no value.</p>
              </div>
            ) : <>
            <label htmlFor="mv" className="mb-2 block text-[14px] font-medium text-muted">Amount</label>
            <div className="flex h-16 items-center rounded-2xl border border-line px-4 focus-within:border-accent/50">
              <span className="text-[24px] font-semibold text-faint">$</span>
              <input id="mv" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^0-9.]/g, '').slice(0, 7))} className="num w-full bg-transparent pl-1 text-[28px] font-semibold outline-none" />
            </div>
            {sheet === 'in' ? (
              <>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">Moves USDC from your Pollar wallet (${me.pollarBalance ? money(me.pollarBalance) : '0.00'}) into Fair Call. Pollar sends it and pays the fee. No USDC there yet? Press Add USDC with Pollar: pick USD, press Simulate transfer, and it arrives in seconds.</p>
                <Button size="lg" full className="mt-5" busy={busy === 'add'} disabled={!Number(amt) || !me.user.pollarWallet} onClick={addFromPollar}>Add ${amt || 0} with Pollar</Button>
              </>
            ) : (
              <>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">Sends USDC from Fair Call to your Pollar wallet. We pay the fee.</p>
                <Button size="lg" full className="mt-5" busy={busy === 'cash'} disabled={!Number(amt)} onClick={cashOut}>Send ${amt || 0}</Button>
              </>
            )}
            <p className="mt-3 flex justify-center"><Pill>Test network only</Pill></p>
          </>}
          </Sheet>
        </div>
      ) : null}
    </NeedSignIn>
  );
}

function LookSwitch() {
  const [t, setT] = useState<'dark' | 'light'>('dark');
  useEffect(() => { setT(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'); }, []);
  const set = (n: 'dark' | 'light') => { document.documentElement.dataset.theme = n; document.cookie = `fc_theme=${n}; path=/; max-age=31536000; samesite=lax`; setT(n); };
  return <Segmented id="look" value={t} onChange={set} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} />;
}

function Clock24() {
  const [t, setT] = useState('');
  useEffect(() => { const f = () => setT(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Accra' })); f(); const i = setInterval(f, 30000); return () => clearInterval(i); }, []);
  return <b className="font-medium text-white">{t}</b>;
}
