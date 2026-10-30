import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  action,
  dark,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  action?: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'flex flex-col gap-5',
        align === 'center' ? 'items-center text-center' : 'items-start',
        action && 'md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={clsx('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && (
          <span
            className={clsx(
              'mb-4 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em]',
              dark ? 'text-cyan-300' : 'text-coral-600 dark:text-coral-400',
            )}
          >
            <span
              className={clsx('h-px w-8', dark ? 'bg-cyan-300/60' : 'bg-coral-500/60')}
              aria-hidden
            />
            {eyebrow}
          </span>
        )}
        <h2
          className={clsx(
            'text-3xl font-bold leading-[1.1] sm:text-4xl lg:text-[2.75rem]',
            dark ? 'text-white' : 'text-navy-900 dark:text-white',
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={clsx(
              'mt-4 text-base leading-7 sm:text-lg',
              dark ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400',
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
