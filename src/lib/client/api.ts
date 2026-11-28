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
  return body as T;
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
export const dateTime = (iso: string) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
