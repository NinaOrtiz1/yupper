import { clsx } from 'clsx';

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-[rgb(var(--theme-text-rgb))]">{label}</p>
        {description && <p className="mt-0.5 text-xs text-[rgb(var(--theme-muted-rgb))]">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative h-7 w-12 shrink-0 rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 focus-visible:ring-offset-2 disabled:opacity-50 dark:focus-visible:ring-offset-ink-900',
          checked
            ? 'border-emerald-400 bg-[linear-gradient(135deg,#34d399_0%,#10b981_100%)] shadow-[0_10px_24px_-18px_rgba(16,185,129,0.8)]'
            : 'border-slate-200 bg-slate-200 shadow-inner dark:border-white/10 dark:bg-white/10',
        )}
      >
        <span
          className={clsx(
            'absolute top-1 size-5 rounded-full bg-white shadow-[0_8px_16px_-10px_rgba(15,23,42,0.6)] transition-all duration-200',
            checked ? 'left-6' : 'left-1',
          )}
        />
      </button>
    </div>
  );
}
