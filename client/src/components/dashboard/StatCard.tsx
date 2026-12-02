import type { LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';

type Tone = 'navy' | 'coral' | 'cyan' | 'emerald' | 'amber' | 'slate';

const tones: Record<Tone, string> = {
  navy: 'bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--theme-text-rgb))]',
  coral: 'bg-[rgb(var(--brand-yellow-rgb)/0.18)] text-[rgb(var(--brand-yellow-ink))] dark:text-[rgb(var(--brand-yellow-rgb))]',
  cyan: 'bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--theme-muted-rgb))]',
  emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  amber: 'bg-[rgb(var(--brand-yellow-rgb)/0.18)] text-[rgb(var(--brand-yellow-ink))] dark:text-[rgb(var(--brand-yellow-rgb))]',
  slate: 'bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--theme-muted-rgb))]',
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'navy',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}) {
  return (
    <div className="yupper-card rounded-card border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-4 shadow-[0_18px_38px_-30px_rgba(0,0,0,0.9)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[rgb(var(--theme-muted-rgb))]">{label}</p>
          <p className="mt-2 font-display text-[2rem] font-bold leading-none text-[rgb(var(--theme-text-rgb))]">{value}</p>
        </div>
        <span
          className={clsx(
            'grid size-11 shrink-0 place-items-center rounded-xl border border-[rgb(var(--theme-border-rgb))]',
            tones[tone],
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
      {hint && <p className="mt-3 text-[11px] leading-4 text-[rgb(var(--theme-muted-rgb))]">{hint}</p>}
    </div>
  );
}
