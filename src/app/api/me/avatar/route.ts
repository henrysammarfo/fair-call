import { withUser, ok, fail } from '@/lib/server/api';
import { q } from '@/lib/server/db';
import { isPreset, resolveAvatar } from '@/lib/avatars';
export const runtime = 'nodejs';

/** Change your profile picture: pick one of ours ({preset}) or go back to your sign-in photo ({use:'photo'}). Photo uploads are not on in Ticket. */
export async function POST(req: Request) {
  return withUser(req, async (u) => {
    if ((req.headers.get('content-type') ?? '').startsWith('multipart/form-data')) return fail('Photo uploads are not on yet. Pick one of ours.', 400);
    const b = await req.json().catch(() => null) as { preset?: string; use?: string } | null;
    let value: string | null;
    if (b?.use === 'photo') { if (!u.photo_url) return fail('Your sign in has no photo.'); value = null; }
    else if (typeof b?.preset === 'string' && isPreset(b.preset)) value = 'p:' + b.preset;
    else return fail('Pick one of the avatars.');
    await q('update users set avatar = $2 where id = $1', [u.id, value]);
    return ok({ avatar: resolveAvatar(value, u.photo_url, u.id) });
  }, { write: true });
}
