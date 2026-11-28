'use client';
import { useRef, useState } from 'react';
import clsx from 'clsx';
import { Face, PRESET_ART } from '@/components/Face';
import { PRESETS } from '@/lib/avatars';
import { useToast } from '@/components/Toast';

/** Pick a Fair Call face, upload your own photo, or go back to your Google photo. Saved on our server, so it follows you. */
export function AvatarPicker({ current, hasPhoto, onSaved }: { current?: string; hasPhoto?: boolean; onSaved: () => void }) {
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string>('');
  const [val, setVal] = useState(current);
  async function save(body: BodyInit, json: boolean, key: string) {
    setBusy(key);
    try {
      const r = await fetch('/api/me/avatar', { method: 'POST', body, headers: json ? { 'content-type': 'application/json' } : undefined });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'That did not save. Try again.');
      setVal(j.avatar); onSaved(); toast('Picture saved.');
    } catch (e) { toast((e as Error).message, 'bad'); } finally { setBusy(''); }
  }
  // Big phone photos are shrunk in the browser first (longest side 1024 px), so uploads stay small and fast.
  async function shrink(f: File): Promise<Blob> {
    if (f.size < 1_500_000 || f.type === 'image/gif') return f;
    try {
      const bmp = await createImageBitmap(f);
      const k = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise<Blob>((res) => c.toBlob((b) => res(b ?? f), 'image/jpeg', 0.88));
    } catch { return f; }
  }
  async function upload(f?: File) {
    if (!f) return;
    if (!/^image\/(png|jpeg|webp|gif|avif)$/.test(f.type)) { toast('Use a PNG, JPG, WebP, GIF or AVIF picture.', 'bad'); return; }
    const b = await shrink(f);
    if (b.size > 4_000_000) { toast('That picture is too big. Use one under 4 MB.', 'bad'); return; }
    const fd = new FormData(); fd.append('file', b, 'photo'); save(fd, false, 'upload');
  }
  return (
    <div>
      <div className="flex items-center gap-4">
        <Face value={val} size={72} className="ring-2 ring-[var(--c-line-2)]" />
        <div className="flex min-w-0 flex-1 flex-wrap gap-2">
          <button type="button" onClick={() => file.current?.click()} disabled={!!busy} className="inline-flex h-10 items-center rounded-full bg-[var(--c-ink)] px-4 text-[13.5px] font-semibold text-[var(--c-page)] disabled:opacity-50">{busy === 'upload' ? 'Uploading…' : 'Upload a photo'}</button>
          {hasPhoto ? <button type="button" onClick={() => save(JSON.stringify({ use: 'photo' }), true, 'photo')} disabled={!!busy} className="inline-flex h-10 items-center rounded-full bg-well px-4 text-[13.5px] font-medium text-ink ring-1 ring-[var(--c-line-2)] disabled:opacity-50">Use my Google photo</button> : null}
          <input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="sr-only" aria-label="Upload a profile photo" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
      </div>
      <p className="mt-3 text-[12.5px] leading-relaxed text-muted">PNG, JPG, WebP, GIF or AVIF. We crop it square and shrink it, and only keep the small copy. Or pick one of ours:</p>
      <div className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-8" role="radiogroup" aria-label="Fair Call faces">
        {PRESETS.map((id) => {
          const on = val === 'p:' + id;
          return (
            <button key={id} type="button" role="radio" aria-checked={on} aria-label={PRESET_ART[id].name} title={PRESET_ART[id].name} disabled={!!busy}
              onClick={() => save(JSON.stringify({ preset: id }), true, id)}
              className={clsx('group relative grid place-items-center rounded-full p-0.5 transition-transform active:scale-95', on ? 'ring-[3px] ring-[var(--c-ink)]' : 'ring-1 ring-[var(--c-line-2)] hover:ring-[var(--c-ink-2)]')}>
              <Face value={'p:' + id} size={56} className="!size-full aspect-square" />
              {busy === id ? <span className="absolute inset-0 grid place-items-center rounded-full bg-black/50 text-[11px] text-white">…</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
