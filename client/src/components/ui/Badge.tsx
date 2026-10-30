import type { ReactNode } from 'react';
import { clsx } from 'clsx';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'brand' | 'outline';

const tones: Record<Tone, string> = {
  neutral: 'bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--theme-text-rgb))] ring-1 ring-[rgb(var(--theme-border-rgb))]',
  success: 'bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-400/20',
  warning: 'bg-amber-500/10 text-amber-300 ring-1 ring-amber-300/20',
  danger: 'bg-rose-500/10 text-rose-300 ring-1 ring-rose-300/20',
  info: 'bg-sky-500/10 text-sky-300 ring-1 ring-sky-300/20',
  brand: 'bg-[rgb(var(--brand-yellow-rgb))] text-[rgb(var(--brand-black-rgb))]',
  outline: 'border border-[rgb(var(--theme-border-rgb))] text-[rgb(var(--theme-text-rgb))] bg-transparent',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
  dot,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide',
        tones[tone],
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}
