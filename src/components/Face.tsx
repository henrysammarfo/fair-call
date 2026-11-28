'use client';
/* Fair Call faces: 16 hand-drawn sticker avatars (bold flat colour, thick ink outline, tiny highlight),
   plus uploaded / Google photos. One component renders any avatar value: 'p:<preset>', 'u:<url>' or 's:<seed>'. */
import clsx from 'clsx';
import type { CSSProperties, ReactNode } from 'react';
import { PRESETS, resolveAvatar, type PresetId } from '@/lib/avatars';

const INK = '#0b0b0c';
const eye = (x: number, y: number, r = 3.2) => <><circle cx={x} cy={y} r={r} fill={INK} /><circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.32} fill="#fff" /></>;
const smile = (d = 'M24 41q8 7 16 0') => <path d={d} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />;
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const };

export const PRESET_ART: Record<PresetId, { name: string; bg: string; art: ReactNode }> = {
  ref: { name: 'The Ref', bg: '#f4f1ea', art: <><g clipPath="url(#c)">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 8} y="40" width="4" height="24" fill={INK} />)}</g><circle cx="32" cy="27" r="15" fill="#ffcf9e" {...S} />{eye(26.5, 26)}{eye(37.5, 26)}<rect x="27" y="33" width="10" height="5" rx="2.5" fill="#c6f432" {...S} strokeWidth={2} /><path d="M37 35.5h7" stroke={INK} strokeWidth="2" /></> },
  bolt: { name: 'Bolt', bg: '#c6f432', art: <><path d="M35 6 15 36h14l-4 22 22-32H33l2-20Z" fill="#fff" {...S} />{eye(28, 30, 2.6)}{eye(36, 30, 2.6)}</> },
  oracle: { name: 'Oracle', bg: '#8b5cf6', art: <><rect x="19" y="47" width="26" height="8" rx="3" fill="#2a1a4a" {...S} /><circle cx="32" cy="31" r="17" fill="#e9ddff" {...S} /><ellipse cx="32" cy="31" rx="9" ry="6" fill="#fff" {...S} strokeWidth={2.5} /><circle cx="32" cy="31" r="3.6" fill={INK} /><path d="M21 20l2 3M43 20l-2 3M32 12v3" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></> },
  lucky: { name: 'Lucky', bg: '#16a34a', art: <>{[[32, 18], [46, 32], [32, 46], [18, 32]].map(([x, y]) => <circle key={x + '' + y} cx={x} cy={y} r="11" fill="#86efac" {...S} />)}<circle cx="32" cy="32" r="9" fill="#86efac" />{eye(28.5, 30, 2.4)}{eye(35.5, 30, 2.4)}{smile('M28 35q4 4 8 0')}</> },
  smirk: { name: 'Smirk', bg: '#c2581b', art: <><rect x="14" y="12" width="36" height="40" rx="14" fill="#ffd6b0" {...S} /><path d="M14 24q4-14 18-14t18 14q-8-5-18-3t-18 3Z" fill={INK} />{eye(25, 32)}<path d="M35 30h8" stroke={INK} strokeWidth="3" strokeLinecap="round" />{smile('M27 43q7 2 11-3')}</> },
  nova: { name: 'Nova', bg: '#2f6bff', art: <><path d="M32 7l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 24l16-2 7-15Z" fill="#ffe14d" {...S} />{eye(27, 30, 2.6)}{eye(37, 30, 2.6)}{smile('M28 36q4 4 8 0')}</> },
  gum: { name: 'Gum', bg: '#ff5fa2', art: <><circle cx="32" cy="28" r="15" fill="#ffd1e6" {...S} />{eye(26, 25, 2.8)}{eye(38, 25, 2.8)}<circle cx="32" cy="42" r="10" fill="#ff9ccb" {...S} /><circle cx="29" cy="39" r="2.5" fill="#fff" /></> },
  shades: { name: 'Shades', bg: '#ffd400', art: <><circle cx="32" cy="32" r="20" fill="#ffe86b" {...S} /><path d="M15 26h34v4h-2v4h-4v2h-6v-2h-2v-4h-4v4h-2v2h-6v-2h-4v-4h-4v-4Z" fill={INK} /><rect x="20" y="28" width="3" height="2" fill="#fff" /><rect x="36" y="28" width="3" height="2" fill="#fff" />{smile('M24 41q8 6 16 0')}</> },
  ghost: { name: 'Ghost', bg: '#141416', art: <><path d="M16 54V30a16 16 0 0 1 32 0v24l-5-4-5 4-6-4-6 4-5-4-5 4Z" fill="#f5f5f7" {...S} stroke="#f5f5f7" strokeWidth={0} /><ellipse cx="26" cy="30" rx="3" ry="4.5" fill={INK} /><ellipse cx="38" cy="30" rx="3" ry="4.5" fill={INK} /><ellipse cx="32" cy="40" rx="3" ry="3.5" fill={INK} /><circle cx="46" cy="16" r="2" fill="#c6f432" /></> },
  drip: { name: 'Drip', bg: '#0ea5e9', art: <><path d="M32 8C24 22 17 30 17 39a15 15 0 0 0 30 0c0-9-7-17-15-31Z" fill="#bae6fd" {...S} />{eye(26.5, 38, 2.8)}{eye(37.5, 38, 2.8)}{smile('M28 45q4 3 8 0')}<path d="M23 30q2-5 5-8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" /></> },
  sprout: { name: 'Sprout', bg: '#34d399', art: <><path d="M32 30V18" stroke={INK} strokeWidth="3" /><path d="M32 20q-12 0-14-10 12 0 14 10Zm0 0q12 0 14-10-12 0-14 10Z" fill="#bbf7d0" {...S} strokeWidth={2.5} /><rect x="17" y="30" width="30" height="24" rx="10" fill="#fef3c7" {...S} />{eye(26, 40, 2.6)}{eye(38, 40, 2.6)}{smile('M28 46q4 3 8 0')}</> },
  cyclops: { name: 'Cyclops', bg: '#ff7a1a', art: <><path d="M14 52c0-22 6-38 18-38s18 16 18 38Z" fill="#ffd29d" {...S} /><circle cx="32" cy="30" r="8" fill="#fff" {...S} /><circle cx="33" cy="31" r="4" fill={INK} /><circle cx="34.5" cy="29.5" r="1.3" fill="#fff" />{smile('M26 44q6 4 12 0')}<path d="M22 14l-3-6M42 14l3-6" stroke={INK} strokeWidth="3" strokeLinecap="round" /></> },
  astro: { name: 'Astro', bg: '#1e1b4b', art: <><circle cx="32" cy="32" r="19" fill="#e5e7eb" {...S} stroke="#e5e7eb" /><rect x="18" y="22" width="28" height="20" rx="10" fill="#0b1026" {...S} stroke="#c7d2fe" strokeWidth={2.5} /><path d="M24 28q4-3 8 0" stroke="#7dd3fc" strokeWidth="2.5" fill="none" strokeLinecap="round" /><circle cx="12" cy="14" r="1.5" fill="#fff" /><circle cx="52" cy="50" r="1.5" fill="#fff" /><circle cx="50" cy="12" r="1" fill="#fff" /></> },
  kitty: { name: 'Kitty', bg: '#f472b6', art: <><path d="M15 50V22l9 8h16l9-8v28a8 8 0 0 1-8 8H23a8 8 0 0 1-8-8Z" fill="#fff1f7" {...S} />{eye(26, 38, 2.8)}{eye(38, 38, 2.8)}<path d="M30 43l2 2 2-2" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 42h7M14 46h7M43 42h7M43 46h7" stroke={INK} strokeWidth="2" strokeLinecap="round" /></> },
  moon: { name: 'Moon', bg: '#312e81', art: <><path d="M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10Z" fill="#fde68a" {...S} /><path d="M20 30q3 3 6 0M30 30q3 3 6 0" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />{smile('M23 38q5 4 10 0')}<text x="44" y="22" fontSize="9" fontWeight="800" fill="#c7d2fe" fontFamily="system-ui">z</text></> },
  flame: { name: 'Flame', bg: '#ef4444', art: <><path d="M32 6c3 10 16 16 16 30a16 16 0 0 1-32 0c0-8 5-12 7-18 2 5 4 7 6 7-1-8 1-13 3-19Z" fill="#ffb020" {...S} /><path d="M32 30c2 5 8 8 8 14a8 8 0 0 1-16 0c0-5 5-8 8-14Z" fill="#ffe14d" />{eye(27, 40, 2.4)}{eye(37, 40, 2.4)}</> },
};

function Preset({ id, tight }: { id: PresetId; tight?: boolean }) {
  const p = PRESET_ART[id];
  return (
    <svg viewBox={tight ? '9 7 46 46' : '0 0 64 64'} className="size-full" aria-hidden>
      <defs><clipPath id="c"><rect width="64" height="64" /></clipPath></defs>
      <rect x="-8" y="-8" width="80" height="80" fill={p.bg} />
      {p.art}
    </svg>
  );
}

/** Any avatar value at any size. `value` from the API; `seed` used when value is missing. */
export function Face({ value, seed = 'x', size = 28, className, style, title }: { value?: string | null; seed?: string; size?: number; className?: string; style?: CSSProperties; title?: string }) {
  const v = value?.startsWith('s:') || !value ? resolveAvatar(null, null, value?.slice(2) || seed) : value;
  const id = v.slice(2);
  return (
    <span title={title} className={clsx('relative inline-block shrink-0 overflow-hidden rounded-full bg-[#1f1f22]', className)} style={{ width: size, height: size, ...style }}>
      {v.startsWith('u:')
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={id} alt="" width={size} height={size} loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover" />
        : <Preset id={(PRESETS as readonly string[]).includes(id) ? (id as PresetId) : 'ref'} tight={size < 34} />}
    </span>
  );
}

/** Stacked faces of people in a market, newest first, with a +N chip when there are more. */
export function FaceStack({ faces, total, size = 22, ring = 'ring-black/40', className }: { faces?: { a: string; n: string }[]; total: number; size?: number; ring?: string; className?: string }) {
  const shown = (faces ?? []).slice(0, total > 4 ? 3 : 4);
  const more = Math.max(0, total - shown.length);
  if (!shown.length && !total) return null;
  return (
    <span className={clsx('flex items-center', className)} aria-label={`${total} ${total === 1 ? 'person' : 'people'} in this market`} role="img">
      {shown.map((f, i) => <Face key={i} value={f.a} seed={f.n + i} size={size} className={clsx('ring-2', ring)} style={{ marginLeft: i ? -size * 0.32 : 0, zIndex: 10 - i }} />)}
      {more ? <span className={clsx('num relative grid place-items-center rounded-full bg-[#1f1f22] font-semibold text-white ring-2', ring)} style={{ width: size, height: size, marginLeft: shown.length ? -size * 0.32 : 0, fontSize: Math.max(9, size * 0.4) }}>+{more > 99 ? 99 : more}</span> : null}
    </span>
  );
}
