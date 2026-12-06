'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }

export async function api<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(url, {
    ...rest,
    credentials: 'same-origin',
    headers: json !== undefined ? { 'content-type': 'application/json', ...(rest.headers ?? {}) } : rest.headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body?.error || 'Something went wrong. Try again.', res.status);
  return localize(body) as T;
}
/** Chain text names SOL tickets in UTC ("... at 01:30 UTC"). Show that time in the viewer's own zone, with the zone named. */
function localize(b: unknown): unknown {
  if (!b || typeof b !== 'object') return b;
  const o = b as { tickets?: { title?: string; resolvesAt?: string }[]; ticket?: { title?: string; resolvesAt?: string } };
  const fix = <X extends { title?: string; resolvesAt?: string }>(t: X): X => (t && t.title && t.resolvesAt ? { ...t, title: localTitle(t.title, t.resolvesAt) } : t);
  if (Array.isArray(o.tickets)) return { ...o, tickets: o.tickets.map(fix) };
  if (o.ticket && typeof o.ticket === 'object' && 'resolvesAt' in o.ticket) return { ...o, ticket: fix(o.ticket) };
  return b;
}

const cache = new Map<string, unknown>();

/** Small fetch hook: shows cached data at once, refreshes in the background. */
export function useApi<T>(url: string | null, opts: { refreshMs?: number } = {}) {
  const [data, setData] = useState<T | undefined>(url ? (cache.get(url) as T | undefined) : undefined);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(!!url && !cache.has(url));
  const live = useRef(true);
  const load = useCallback(async () => {
    if (!url) return;
    try {
      const d = await api<T>(url);
      cache.set(url, d);
      if (live.current) { setData(d); setError(null); }
    } catch (e) {
      if (live.current) setError(e instanceof ApiError ? e : new ApiError('Network problem. Check your connection.', 0));
    } finally { if (live.current) setLoading(false); }
  }, [url]);
  useEffect(() => {
    live.current = true;
    setData(url ? (cache.get(url) as T | undefined) : undefined);
    setLoading(!!url && !cache.has(url));
    load();
    let t: ReturnType<typeof setInterval> | undefined;
    if (opts.refreshMs) t = setInterval(load, opts.refreshMs);
    return () => { live.current = false; if (t) clearInterval(t); };
  }, [url, load, opts.refreshMs]);
  return { data, error, loading, reload: load, mutate: setData };
}

export const money = (micro: string | number | bigint, opts: { sign?: boolean } = {}) => {
  const n = Number(micro) / 1e6;
  const s = new Intl.NumberFormat(undefined, { minimumFractionDigits: n % 1 === 0 && Math.abs(n) >= 100 ? 0 : 2, maximumFractionDigits: 2 }).format(Math.abs(n));
  return (n < 0 ? '−' : opts.sign && n > 0 ? '+' : '') + s;
};
export const pct = (bps: number) => Math.round(bps / 100);
export const shortAddr = (a: string) => `${a.slice(0, 4)} ${a.slice(-4)}`;

export function timeLeft(iso: string, now = Date.now()) {
  const ms = new Date(iso).getTime() - now;
  if (ms <= 0) return null;
  const m = Math.floor(ms / 60000);
  if (m < 1) return 'under a minute';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h} h ${m % 60} min`;
  return `${Math.floor(h / 24)} days`;
}
export const dateTime = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(new Date(iso));
/** Short date and time in the viewer's own time zone, with the zone named (for example "Sun 6 Dec, 01:30 GMT"). */
export const zoneTime = (iso: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(new Date(iso));
/** "SOL above $56.75 at 01:30 UTC" is chain text; show its time in the viewer's zone. */
export const localTitle = (title: string, endIso: string) => title.replace(/ at \d\d:\d\d UTC$/, ' at ' + new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }).format(new Date(endIso)));
