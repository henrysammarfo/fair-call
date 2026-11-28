'use client';
import { Moon, Sun } from '@/components/icons';
import { useEffect, useState } from 'react';
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [t, setT] = useState<'dark' | 'light'>('dark');
  useEffect(() => { setT(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'); }, []);
  const flip = () => {
    const n = t === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = n;
    document.cookie = `fc_theme=${n}; path=/; max-age=31536000; samesite=lax`;
    setT(n);
  };
  return (
    <button onClick={flip} aria-label={t === 'dark' ? 'Use light look' : 'Use dark look'} className={`press grid size-10 place-items-center rounded-full text-muted hover:bg-raised hover:text-ink ${className}`}>
      {t === 'dark' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}
