import type { ReactNode } from 'react';

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="floating-panel flex flex-col justify-between gap-4 border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-4 text-[rgb(var(--theme-text-rgb))] sm:flex-row sm:items-end sm:p-5">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[rgb(var(--brand-yellow-ink))] dark:text-[rgb(var(--brand-yellow-rgb))]">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl font-bold text-[rgb(var(--theme-text-rgb))] sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
