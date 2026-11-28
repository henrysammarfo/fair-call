import 'server-only';
import { timingSafeEqual, createHash } from 'node:crypto';

// Operator access for seeding and the live end to end test. On only while FC_ADMIN_TOKEN is set in the
// server environment; it is removed again after launch. The token is compared in constant time.
export function isAdmin(req: Request): boolean {
  const want = process.env.FC_ADMIN_TOKEN || '';
  const got = req.headers.get('x-admin-token') || '';
  if (want.length < 32 || !got) return false;
  const a = createHash('sha256').update(want).digest(), b = createHash('sha256').update(got).digest();
  return timingSafeEqual(a, b);
}
