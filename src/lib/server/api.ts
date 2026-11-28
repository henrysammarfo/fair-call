import 'server-only';
import { NextResponse } from 'next/server';
import { currentUser, type SessionUser } from './session';
import { ChainError } from './chain';

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'cache-control': 'no-store' } });
export const fail = (message: string, status = 400, extra: Record<string, unknown> = {}) => NextResponse.json({ error: message, ...extra }, { status, headers: { 'cache-control': 'no-store' } });

/** Cookie auth is SameSite=Lax. On top, every write must come from our own origin. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true; // same origin fetches from old browsers and server tools
  try { return new URL(origin).host === new URL(req.url).host || new URL(origin).host === req.headers.get('x-forwarded-host'); } catch { return false; }
}

export async function withUser(req: Request, fn: (u: SessionUser) => Promise<Response>, opts: { write?: boolean } = {}) {
  if (opts.write && !sameOrigin(req)) return fail('Request blocked.', 403);
  const u = await currentUser();
  if (!u) return fail('Please sign in first.', 401);
  return handle(() => fn(u));
}

export async function handle(fn: () => Promise<Response>) {
  try { return await fn(); } catch (e) {
    if (e instanceof ChainError) { console.error('chain', e.detail); return fail(e.friendly, 502); }
    const msg = e instanceof Error ? e.message : String(e);
    console.error('api', msg);
    if (/^(That|This|You|The|Please)/.test(msg)) return fail(msg, 400);
    return fail('Something went wrong on our side. Try again.', 500);
  }
}
