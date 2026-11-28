'use client';
import { AnimatePresence, motion } from 'motion/react';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle } from '@/components/icons';

type L = { href: string; label: string };
type T = { id: number; text: string; tone: 'ok' | 'bad'; link?: L };
const Ctx = createContext<(text: string, tone?: 'ok' | 'bad', link?: L) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastHost({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<T[]>([]);
  const push = useCallback((text: string, tone: 'ok' | 'bad' = 'ok', link?: L) => {
    const id = Date.now() + Math.random();
    setItems((s) => [...s.slice(-2), { id, text, tone, link }]);
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), link ? 6500 : 4200);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-3 z-[80] flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: -16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
              className="glass pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl border border-line px-4 py-3 text-[15px] font-medium shadow-[var(--shadow-lift)]">
              {t.tone === 'ok' ? <CheckCircle2 className="size-5 shrink-0 text-yes" aria-hidden /> : <AlertCircle className="size-5 shrink-0 text-no" aria-hidden />}
              <span>{t.text}</span>
              {t.link ? <a href={t.link.href} target="_blank" rel="noreferrer noopener" className="ml-1 shrink-0 font-semibold text-accent hover:underline">{t.link.label}</a> : null}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
