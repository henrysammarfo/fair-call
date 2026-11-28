import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { withUser, ok, fail } from '@/lib/server/api';
import { q } from '@/lib/server/db';
import { saveAvatar } from '@/lib/server/supabase';
import { isPreset, resolveAvatar } from '@/lib/avatars';
export const runtime = 'nodejs';
export const maxDuration = 30;

const MAX = 4_000_000; // 4 MB in (the host caps request bodies at 4.5 MB; the picker shrinks big photos first)
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'];

/** Change your profile picture: upload a photo (multipart "file"), pick one of ours ({preset}), or go back to your sign-in photo ({use:'photo'}). */
export async function POST(req: Request) {
  return withUser(req, async (u) => {
    const type = req.headers.get('content-type') ?? '';
    let value: string | null;
    if (type.startsWith('multipart/form-data')) {
      const form = await req.formData().catch(() => null);
      const f = form?.get('file');
      if (!(f instanceof Blob) || f.size === 0) return fail('Pick a picture first.');
      if (f.size > MAX) return fail('That picture is too big. Use one under 4 MB.');
      if (!TYPES.includes(f.type)) return fail('Use a PNG, JPG, WebP, GIF or AVIF picture.');
      let out: Buffer;
      try {
        const img = sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 40_000_000, animated: false });
        const meta = await img.metadata();
        if (!meta.width || !meta.height || !['png', 'jpeg', 'webp', 'gif', 'heif'].includes(meta.format ?? '')) return fail('That file is not a picture we can read.');
        out = await img.rotate().resize(256, 256, { fit: 'cover', position: 'attention' }).webp({ quality: 82 }).toBuffer();
      } catch { return fail('That file is not a picture we can read.'); }
      const url = await saveAvatar(u.id, out, createHash('sha256').update(out).digest('hex'));
      if (!url) return fail('Uploads are not available right now. Pick one of ours instead.', 503);
      value = 'u:' + url;
    } else {
      const b = await req.json().catch(() => null) as { preset?: string; use?: string } | null;
      if (b?.use === 'photo') { if (!u.photo_url) return fail('Your sign in has no photo.'); value = null; }
      else if (typeof b?.preset === 'string' && isPreset(b.preset)) value = 'p:' + b.preset;
      else return fail('Pick one of the avatars.');
    }
    await q('update users set avatar = $2 where id = $1', [u.id, value]);
    return ok({ avatar: resolveAvatar(value, u.photo_url, u.id) });
  }, { write: true });
}
