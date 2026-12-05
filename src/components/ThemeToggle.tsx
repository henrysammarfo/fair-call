'use client';
import { Moon, Sun } from '@/components/icons';
import { useEffect, useState } from 'react';

type Theme = 'dark' | 'light';
const read = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
/** One source of truth for the look: the html data-theme attribute plus the ticket_theme cookie. Every toggle stays in sync. */
export function setTheme(n: Theme) {
  document.documentElement.dataset.theme = n;
  document.cookie = `ticket_theme=${n}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', n === 'light' ? '#fbf9f7' : '#050507');
  window.dispatchEvent(new CustomEvent('fc-theme', { detail: n }));
}
export function useTheme() {
  const [t, setT] = useState<Theme>('dark');
  useEffect(() => {
    setT(read());
    const on = () => setT(read());
    window.addEventListener('fc-theme', on);
    return () => window.removeEventListener('fc-theme', on);
  }, []);
  return [t, setTheme] as const;
}
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [t, set] = useTheme();
  return (
    <button onClick={() => set(t === 'dark' ? 'light' : 'dark')} aria-label={t === 'dark' ? 'Use light look' : 'Use dark look'} className={`press grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink ${className}`}>
      {t === 'dark' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}
