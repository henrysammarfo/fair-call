'use client';
/** Minimal Wallet Standard client (github.com/wallet-standard/wallet-standard, packages/core/app/src/wallets.ts):
 *  we announce app-ready, collect registered wallets, and use three features only:
 *  standard:connect, solana:signMessage, solana:signAndSendTransaction (chain solana:devnet). */
type Account = { address: string; publicKey: Uint8Array };
type Wallet = { name: string; icon: string; chains: readonly string[]; accounts: readonly Account[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- feature objects are wallet-defined (Wallet Standard)
  features: Record<string, any> };
const found: Wallet[] = [];
let started = false;
function start() {
  if (started || typeof window === 'undefined') return; started = true;
  const api = { register: (...ws: Wallet[]) => { for (const w of ws) if (!found.includes(w)) found.push(w); return () => {}; } };
  window.addEventListener('wallet-standard:register-wallet', ((e: CustomEvent) => { try { e.detail(api); } catch {} }) as EventListener);
  try {
    const ev = new Event('wallet-standard:app-ready') as Event & { detail: typeof api };
    Object.defineProperty(ev, 'detail', { value: api });
    window.dispatchEvent(ev);
  } catch {}
}
export function solflare(): Wallet | null {
  start();
  return found.find((w) => /solflare/i.test(w.name) && w.features['standard:connect'] && w.features['solana:signAndSendTransaction']) ?? null;
}
export async function waitForSolflare(ms = 1200): Promise<Wallet | null> {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { const w = solflare(); if (w) return w; await new Promise((r) => setTimeout(r, 120)); }
  return solflare();
}
export const isPhone = () => typeof navigator !== 'undefined' && /iPhone|iPad|Android/i.test(navigator.userAgent);
/** Opens this page inside Solflare's in-app browser (docs.solflare.com, deeplinks / browse). */
export const openInSolflare = () => { const u = encodeURIComponent(location.href); location.href = `https://solflare.com/ul/v1/browse/${u}?ref=${encodeURIComponent(location.origin)}`; };

export async function connect(w: Wallet): Promise<Account> {
  const r = await w.features['standard:connect'].connect();
  const acc: Account | undefined = r?.accounts?.[0] ?? w.accounts[0];
  if (!acc) throw new Error('Solflare did not share an account.');
  return acc;
}
export async function signMessage(w: Wallet, account: Account, message: Uint8Array): Promise<Uint8Array> {
  const f = w.features['solana:signMessage']; if (!f) throw new Error('This Solflare version cannot sign in. Update Solflare and try again.');
  const [out] = await f.signMessage({ account, message });
  return out.signature as Uint8Array;
}
export async function signAndSend(w: Wallet, account: Account, txBase64: string): Promise<string> {
  const bytes = Uint8Array.from(atob(txBase64), (c) => c.charCodeAt(0));
  const [out] = await w.features['solana:signAndSendTransaction'].signAndSendTransaction({ account, transaction: bytes, chain: 'solana:devnet' });
  return b58(out.signature as Uint8Array);
}
const ALPHA = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function b58(b: Uint8Array) {
  let n = 0n; for (const x of b) n = n * 256n + BigInt(x);
  let s = ''; while (n > 0n) { s = ALPHA[Number(n % 58n)] + s; n /= 58n; }
  for (const x of b) { if (x === 0) s = '1' + s; else break; }
  return s;
}
