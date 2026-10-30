import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Breadcrumbs } from './Breadcrumbs';

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: { label: string; to?: string }[];
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={clsx(
        'relative overflow-hidden border-b border-slate-200 bg-white pb-14 pt-28 dark:border-white/10 dark:bg-ink-900 sm:pb-16 sm:pt-32',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-32 -top-20 size-[420px] rounded-full bg-cyan-400/10 blur-[100px]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-24 bottom-0 size-72 rounded-full bg-coral-400/10 blur-[90px]"
        aria-hidden
      />
      <div className="container-page relative max-w-4xl">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        {eyebrow && (
          <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-coral-600 dark:text-coral-400">
            <span className="h-px w-8 bg-coral-500/60" aria-hidden />
            {eyebrow}
          </span>
        )}
        <h1 className="mt-3 font-display text-3xl font-bold leading-[1.08] text-navy-900 dark:text-white sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-400 sm:text-lg">
            {description}
          </p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
