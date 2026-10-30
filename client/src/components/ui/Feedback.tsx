import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';

export function Spinner({ className, label = 'Cargando' }: { className?: string; label?: string }) {
  return (
    <span role="status" className={clsx('inline-flex items-center gap-2 text-sm text-slate-500', className)}>
      <Loader2 className="size-4 animate-spin" aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function PageLoader({ label = 'Cargando YUPPER Web…' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4" role="status">
      <div className="relative grid size-14 place-items-center rounded-2xl bg-navy-900 text-white shadow-glow dark:bg-white dark:text-navy-900">
        <span className="absolute inset-0 rounded-2xl bg-coral-500/40 animate-pulse-ring" aria-hidden />
        <Loader2 className="size-6 animate-spin" aria-hidden />
      </div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-12 text-center dark:border-white/10 dark:bg-white/[0.02]',
        className,
      )}
    >
      <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-white text-slate-400 shadow-sm dark:bg-white/5 dark:text-slate-500">
        {icon ?? <Inbox className="size-6" aria-hidden />}
      </div>
      <h3 className="font-display text-base font-semibold text-navy-900 dark:text-white">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'No pudimos cargar la información',
  description = 'Verifica tu conexión e intenta de nuevo.',
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={clsx(
        'flex flex-col items-center justify-center rounded-card border border-rose-200 bg-rose-50/70 px-6 py-12 text-center dark:border-rose-500/20 dark:bg-rose-500/5',
        className,
      )}
    >
      <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-white text-rose-600 shadow-sm dark:bg-white/5 dark:text-rose-300">
        <AlertTriangle className="size-6" aria-hidden />
      </div>
      <h3 className="font-display text-base font-semibold text-navy-900 dark:text-white">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-control bg-black px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-navy-800 dark:bg-white dark:text-navy-900"
        >
          <RefreshCw className="size-4" aria-hidden /> Reintentar
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        'animate-pulse rounded-xl bg-slate-200/80 dark:bg-white/10',
        className,
      )}
      aria-hidden
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="yupper-card rounded-card border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-ink-800">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="mt-4 h-8 w-2/3" />
      <Skeleton className="mt-3 h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-4/5" />
    </div>
  );
}
