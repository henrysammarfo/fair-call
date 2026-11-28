import { MarkTally, WordTally } from '@/components/brand/Marks';
/** The Tally brand: a glass tile with two bars, the second with a lit cap, plus the outlined "faircall" wordmark. */
export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return <MarkTally className={className} id="logo-mark" />;
}
export function Logo({ className, word = 'h-[19px]' }: { className?: string; word?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-ink ${className ?? ''}`}>
      <LogoMark className="size-9" />
      <WordTally className={`w-auto ${word}`} />
    </span>
  );
}
