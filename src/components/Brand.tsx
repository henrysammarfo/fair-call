'use client';
import Image from 'next/image';
import clsx from 'clsx';

const CAT: Record<string, string> = { Money: 'money', Tech: 'tech', Sport: 'sport', World: 'world', Weather: 'weather', Culture: 'culture', Crypto: 'money', Prints: 'tech', Rates: 'world', Esports: 'sport', Combo: 'culture' };
export function CatTile({ category, size = 44, className }: { category: string; size?: number; className?: string }) {
  return (
    <span className={clsx('squircle relative shrink-0 overflow-hidden', className)} style={{ ['--r-lg' as string]: `${Math.round(size * 0.27)}px`, width: size, height: size }}>
      <Image src={`/cat/${CAT[category] ?? 'world'}.webp`} alt="" width={size} height={size} className="size-full object-cover" />
    </span>
  );
}

const HUES = [228, 160, 350, 40, 280, 190];
export function Avatar({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  const h = HUES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
  return (
    <span aria-hidden className={clsx('squircle inline-grid shrink-0 place-items-center font-semibold text-white ring-2 ring-card', className)}
      style={{ ['--r-lg' as string]: `${Math.round(size * 0.3)}px`, width: size, height: size, fontSize: size * 0.42, background: `linear-gradient(135deg, hsl(${h} 80% 66%), hsl(${(h + 40) % 360} 70% 48%))` }}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
