'use client';
import { useEffect, useState } from 'react';
import { Segmented } from '@/components/motion';
import { usePollar } from '@pollar/react';
import { ArrowDownLeft, ArrowUpRight, Gift, LogOut, Wallet, Landmark, KeyRound, ExternalLink, Copy, Trophy, Receipt, Undo2 } from 'lucide-react';
import { PageTitle } from '@/components/AppShell';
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
  const [sheet, setSheet] = useState<'' | 'in' | 'out'>('');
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
  async function seeQuote() {
    setBusy('quote'); setRampNote('');
    try {
      const client = pollar.getClient() as unknown as { getRampRoutes?: (d: 'ONRAMP' | 'OFFRAMP') => Promise<{ routes?: unknown[] }> };
      const routes = client.getRampRoutes ? await client.getRampRoutes('ONRAMP').then((r) => r?.routes ?? []).catch(() => null) : null;
      if (routes && routes.length === 0) { setRampNote('No cash route fits your account yet. Pollar test mode only has a few routes turned on. Nothing was charged.'); return; }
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
        <div className="mx-auto max-w-3xl">
          <PageTitle title={me.user.name || 'You'} sub={`${me.user.email ?? 'Signed in'}${me.user.provider ? ` · signed in with ${me.user.provider === 'google' ? 'Google' : me.user.provider === 'email' ? 'email' : me.user.provider}` : ''}`} />
          <Card className="relative overflow-hidden p-6 sm:p-8">
            <p className="eyebrow">Practice balance</p>
            <p className="relative mt-1 num mt-2 text-[48px] font-semibold leading-none tracking-[-0.04em] sm:text-[64px]">$<Roll value={money(me.balance)} /></p>
            <p className="relative mt-2 text-[14px] text-muted">Play money on the Solana test network. It has no cash value.</p>
            <div className="relative mt-6 grid grid-cols-2 gap-2.5">
              <Button variant="soft" onClick={() => setSheet('in')}><ArrowDownLeft className="size-5" aria-hidden />Add money</Button>
              <Button variant="ghost" onClick={() => setSheet('out')} disabled={!me.user.pollarWallet}><ArrowUpRight className="size-5" aria-hidden />Send money</Button>
            </div>
          </Card>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-[17px] font-semibold"><Wallet className="size-5 text-accent" aria-hidden />Pollar wallet</h2><PollarMark /></div>
              {me.user.pollarWallet ? (
                <>
                  <p className="num text-[28px] font-semibold tracking-[-0.02em]">${me.pollarBalance ? money(me.pollarBalance) : '0.00'}</p>
                  <button onClick={() => copy(me.user.pollarWallet!)} className="press mt-1 inline-flex h-9 items-center gap-1.5 rounded-full text-[14px] text-muted hover:text-ink"><span className="font-mono">{shortAddr(me.user.pollarWallet)}</span><Copy className="size-3.5" aria-hidden /><span className="sr-only">Copy address</span></button>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">Your own Solana wallet, made by Pollar when you signed in. Move practice dollars between it and Fair Call any time.</p>
                </>
              ) : <p className="text-[15px] leading-relaxed text-muted">Your Pollar wallet on Solana is not switched on yet. Bets use your Fair Call balance, so everything else works.</p>}
            </Card>
            <Card className="p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-[17px] font-semibold"><Landmark className="size-5 text-accent" aria-hidden />Cash in or out</h2><PollarMark /></div>
              <p className="text-[14px] leading-relaxed text-muted">See what it would cost to buy digital dollars with cash, through Pollar in test mode. Nothing is charged.</p>
              <Button variant="ghost" className="mt-4" onClick={seeQuote} disabled={busy === 'quote'}>{busy === 'quote' ? 'Checking routes…' : 'See a quote'}</Button>
              {rampNote ? <p className="mt-3 text-[13.5px] leading-relaxed text-muted" role="status">{rampNote}</p> : null}
            </Card>
          </div>

          <Card className="mt-4 p-5 sm:p-6">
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

          <Card className="mt-4 p-5 sm:p-6">
            <h2 className="mb-2 flex items-center gap-2 text-[17px] font-semibold"><KeyRound className="size-5 text-accent" aria-hidden />How your account is kept safe</h2>
            <ul className="space-y-2 text-[14px] leading-relaxed text-muted">
              <li>You sign in with Pollar. We never see your password.</li>
              <li>Your Fair Call balance lives in a Solana account we hold for you, locked with strong encryption on our server, so it follows you to any device. This is play money only.</li>
              <li>Your Pollar wallet is yours. Pollar keeps its key, not us.</li>
            </ul>
            <a href={addrLink(me.user.seat)} target="_blank" rel="noreferrer noopener" className="mt-3 inline-flex h-10 items-center gap-1.5 text-[14px] font-semibold text-accent hover:underline">See your balance account on Solana<ExternalLink className="size-4" aria-hidden /></a>
          </Card>

          <Card className="mt-4 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="flex-1"><h2 className="text-[17px] font-semibold">Look</h2><p className="mt-0.5 text-[14px] text-muted">Saved on this device.</p></div>
            <LookSwitch />
          </Card>

          <Button variant="ghost" full className="mt-6" busy={busy === 'out'} onClick={signOut}><LogOut className="size-5" aria-hidden />Sign out</Button>
          <p className="mt-3 text-center text-[13px] text-muted">Member since {dateTime(me.user.since)}</p>

          <Sheet open={!!sheet} onClose={() => setSheet('')} title={sheet === 'in' ? 'Add money' : 'Send to your Pollar wallet'}>
            <label htmlFor="mv" className="mb-2 block text-[14px] font-medium text-muted">Amount</label>
            <div className="flex h-16 items-center rounded-2xl border border-line px-4 focus-within:border-accent/50">
              <span className="text-[24px] font-semibold text-faint">$</span>
              <input id="mv" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^0-9.]/g, '').slice(0, 7))} className="num w-full bg-transparent pl-1 text-[28px] font-semibold outline-none" />
            </div>
            {sheet === 'in' ? (
              <>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">Moves practice dollars from your Pollar wallet (${me.pollarBalance ? money(me.pollarBalance) : '0.00'}) into Fair Call. Pollar sends it and pays the fee.</p>
                <Button size="lg" full className="mt-5" busy={busy === 'add'} disabled={!Number(amt) || !me.user.pollarWallet} onClick={addFromPollar}>Add ${amt || 0} with Pollar</Button>
              </>
            ) : (
              <>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">Sends practice dollars from Fair Call to your Pollar wallet. We pay the fee.</p>
                <Button size="lg" full className="mt-5" busy={busy === 'cash'} disabled={!Number(amt)} onClick={cashOut}>Send ${amt || 0}</Button>
              </>
            )}
            <p className="mt-3 flex justify-center"><Pill>Test network only</Pill></p>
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
