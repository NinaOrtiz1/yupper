import type { LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';

type Tone = 'navy' | 'coral' | 'cyan' | 'emerald' | 'amber' | 'slate';

const tones: Record<Tone, string> = {
  navy: 'bg-[#1a2330] text-[#FFC72C]',
  coral: 'bg-[#1f2937] text-[#FFC72C]',
  cyan: 'bg-[#16212b] text-[#8ad1ff]',
  emerald: 'bg-[#152a22] text-[#7ae3a5]',
  amber: 'bg-[#2a220d] text-[#f7c75c]',
  slate: 'bg-[#1c2430] text-[#e6edf7]',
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
        <span className={clsx('grid size-11 shrink-0 place-items-center rounded-xl border border-white/10', tones[tone])}>
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
      {hint && <p className="mt-3 text-[11px] leading-4 text-[rgb(var(--theme-muted-rgb))]">{hint}</p>}
    </div>
  );
}
