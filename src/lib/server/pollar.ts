import 'server-only';
import { env } from './env';

export type PollarVerified = {
  userId: string; applicationId?: string; expiresAt?: string; network?: string;
  wallet?: unknown; profile?: { email?: string; name?: string; [k: string]: unknown } | null; authProvider?: string;
};

/** Server side check of a Pollar SDK access token. Docs: Server API, POST /v3/tokens/verify. */
export async function verifyPollarToken(accessToken: string): Promise<PollarVerified> {
  const res = await fetch('https://server.api.pollar.xyz/v3/tokens/verify', {
    method: 'POST',
    headers: { 'x-pollar-api-key': env.pollarSecret, 'content-type': 'application/json' },
    body: JSON.stringify({ token: accessToken }),
    cache: 'no-store',
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success || !body?.content?.userId) {
    throw new Error(body?.code || `verify failed ${res.status}`);
  }
  return body.content as PollarVerified;
}
