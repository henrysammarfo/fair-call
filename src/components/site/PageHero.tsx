'use client';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
const ease = [0.23, 1, 0.32, 1] as const;
export function PageHero({ eyebrow, title, sub, children }: { eyebrow: string; title: ReactNode; sub: string; children?: ReactNode }) {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pb-10 pt-16 sm:px-8 sm:pt-24">
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} className="eyebrow mb-5">{eyebrow}</motion.p>
      <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05, ease }} className="display max-w-4xl text-[clamp(40px,1rem+4vw,76px)] font-semibold">{title}</motion.h1>
      <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12, ease }} className="mt-6 max-w-2xl text-[17px] leading-relaxed text-muted sm:text-[19px]">{sub}</motion.p>
      {children}
    </section>
  );
}
