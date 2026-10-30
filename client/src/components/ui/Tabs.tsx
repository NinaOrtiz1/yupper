import { clsx } from 'clsx';

export interface TabItem {
  value: string;
  label: string;
  count?: number;
}

export function Tabs({
  items,
  value,
  onChange,
  ariaLabel,
}: {
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5"
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={value === item.value}
          onClick={() => onChange(item.value)}
          className={clsx(
            'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm',
            value === item.value
              ? 'bg-white text-navy-900 shadow-sm dark:bg-ink-700 dark:text-white'
              : 'text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white',
          )}
        >
          {item.label}
          {item.count !== undefined && (
            <span
              className={clsx(
                'rounded-full px-1.5 py-0.5 text-[10px]',
                value === item.value
                  ? 'bg-coral-50 text-coral-600 dark:bg-coral-500/20 dark:text-coral-300'
                  : 'bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-400',
              )}
            >
              {item.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
