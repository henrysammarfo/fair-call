import 'server-only';
import { cookies, headers } from 'next/headers';
import { q, one } from './db';
import { sha256, token } from './crypto';

export const COOKIE = 'ticket_session';
const DAYS = 30;

export type SessionUser = {
  id: string; email: string | null; display_name: string | null; auth_provider: string | null;
  seat_pubkey: string; pollar_wallet_solana: string | null; created_at: string;
  avatar: string | null; photo_url: string | null;
};

export async function createSession(userId: string) {
  const t = token();
  const ua = (await headers()).get('user-agent')?.slice(0, 300) ?? null;
  await q('insert into sessions(id, user_id, user_agent, expires_at) values ($1,$2,$3, now() + ($4 || \' days\')::interval)', [sha256(t), userId, ua, String(DAYS)]);
  (await cookies()).set(COOKIE, t, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: DAYS * 86400,
  });
}

export async function currentUser(): Promise<SessionUser | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t || t.length > 100) return null;
  return one<SessionUser>(
    `select u.id, u.email, u.display_name, u.auth_provider, u.seat_pubkey, u.pollar_wallet_solana, u.created_at, u.avatar, u.photo_url
       from sessions s join users u on u.id = s.user_id
      where s.id = $1 and s.revoked_at is null and s.expires_at > now()`, [sha256(t)]);
}

export async function endSession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await q('update sessions set revoked_at = now() where id = $1', [sha256(t)]);
  jar.set(COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
}

/** Logs this account out on every device: revokes all its sessions, then clears this cookie. */
export async function endAllSessions() {
  const u = await currentUser();
  if (u) await q('update sessions set revoked_at = now() where user_id = $1 and revoked_at is null', [u.id]);
  await endSession();
}
