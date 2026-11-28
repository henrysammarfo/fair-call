import 'server-only';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { env } from './env';

/** AES-256-GCM. Output: base64(iv | tag | ciphertext). The key lives only in the server environment. */
export function seal(plain: Uint8Array, aad: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', env.seatKey, iv);
  c.setAAD(Buffer.from(aad));
  const body = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64');
}
export function open(sealed: string, aad: string): Uint8Array {
  const raw = Buffer.from(sealed, 'base64');
  const d = createDecipheriv('aes-256-gcm', env.seatKey, raw.subarray(0, 12));
  d.setAAD(Buffer.from(aad));
  d.setAuthTag(raw.subarray(12, 28));
  return new Uint8Array(Buffer.concat([d.update(raw.subarray(28)), d.final()]));
}
export const sha256 = (s: string | Uint8Array) => createHash('sha256').update(s).digest('hex');
export const token = () => randomBytes(32).toString('base64url');
