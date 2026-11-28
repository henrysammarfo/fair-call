import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Supabase services used next to the main Supabase Postgres database:
//  - Storage: a saved copy of every page the referee read, so anyone can check the exact text later.
//  - Realtime: a broadcast after each bet or verdict, so open screens update live.
//  - Auth: every Pollar sign in is mirrored as a Supabase Auth user (identity record; our own cookie session stays the gate).
// All optional at runtime: if the keys are missing the app still works, it just skips these extras.
const url = () => process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY || '';
export const supabaseOn = () => !!(url() && key());
export const SNAP_BUCKET = 'snapshots';

let admin: SupabaseClient | null = null;
function sb() {
  if (!admin) admin = createClient(url(), key(), { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

let bucketReady = false;
async function ensureBucket() {
  if (bucketReady) return;
  const { data } = await sb().storage.getBucket(SNAP_BUCKET);
  if (!data) await sb().storage.createBucket(SNAP_BUCKET, { public: true, fileSizeLimit: 2_000_000, allowedMimeTypes: ['text/markdown', 'text/plain'] });
  bucketReady = true;
}

/** Saves a page snapshot under its content fingerprint. Returns a public link, or null if Storage is off. */
export async function saveSnapshot(slug: string, hash: string, url0: string, markdown: string): Promise<string | null> {
  if (!supabaseOn()) return null;
  try {
    await ensureBucket();
    const path = `${slug}/${hash}.md`;
    const body = `<!-- source: ${url0}\n     sha256: ${hash}\n     saved: ${new Date().toISOString()} -->\n\n${markdown}`;
    const { error } = await sb().storage.from(SNAP_BUCKET).upload(path, new Blob([body], { type: 'text/markdown' }), { upsert: true, contentType: 'text/markdown' });
    if (error) throw error;
    return sb().storage.from(SNAP_BUCKET).getPublicUrl(path).data.publicUrl;
  } catch (e) { console.error('snapshot', String(e).slice(0, 200)); return null; }
}

/** Tells every open screen that a market changed. Uses Realtime Broadcast over HTTPS. */
export async function broadcast(slug: string, payload: Record<string, unknown>) {
  if (!supabaseOn()) return;
  try {
    await fetch(`${url()}/realtime/v1/api/broadcast`, {
      method: 'POST', headers: { apikey: key(), Authorization: `Bearer ${key()}`, 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ topic: `market:${slug}`, event: 'update', payload }, { topic: 'markets', event: 'update', payload: { slug, ...payload } }] }),
      signal: AbortSignal.timeout(4000),
    });
  } catch (e) { console.error('broadcast', String(e).slice(0, 200)); }
}

/** Mirrors a Pollar user into Supabase Auth and returns the Supabase user id. */
export async function mirrorAuthUser(pollarUserId: string, email: string | null, name: string | null): Promise<string | null> {
  if (!supabaseOn()) return null;
  try {
    const mail = email || `${pollarUserId.replace(/[^a-z0-9]/gi, '').slice(0, 40)}@pollar.faircall.invalid`;
    const { data, error } = await sb().auth.admin.createUser({ email: mail, email_confirm: true, user_metadata: { pollar_user_id: pollarUserId, name, provider: 'pollar' } });
    if (data?.user) return data.user.id;
    if (error && /already/i.test(error.message)) {
      const { data: list } = await sb().auth.admin.listUsers({ page: 1, perPage: 1000 });
      return list?.users.find((u) => u.email === mail)?.id ?? null;
    }
    return null;
  } catch (e) { console.error('auth mirror', String(e).slice(0, 200)); return null; }
}

/** Profile pictures: a public bucket of small square WebP files, written only by our server. */
export const AVATAR_BUCKET = 'avatars';
let avatarBucketReady = false;
export async function saveAvatar(userId: string, webp: Buffer, hash: string): Promise<string | null> {
  if (!supabaseOn()) return null;
  if (!avatarBucketReady) {
    const { data } = await sb().storage.getBucket(AVATAR_BUCKET);
    if (!data) await sb().storage.createBucket(AVATAR_BUCKET, { public: true, fileSizeLimit: 400_000, allowedMimeTypes: ['image/webp'] });
    avatarBucketReady = true;
  }
  const path = `${userId}/${hash.slice(0, 16)}.webp`;
  const { error } = await sb().storage.from(AVATAR_BUCKET).upload(path, new Blob([new Uint8Array(webp)], { type: 'image/webp' }), { upsert: true, contentType: 'image/webp', cacheControl: '31536000' });
  if (error) throw new Error(error.message);
  return sb().storage.from(AVATAR_BUCKET).getPublicUrl(path).data.publicUrl;
}
