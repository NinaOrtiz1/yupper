import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  footer,
  backTo,
  backLabel,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  backTo?: string;
  backLabel?: string;
}) {
  return (
    <div>
      {backTo && (
        <Link
          to={backTo}
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden /> {backLabel ?? 'Volver'}
        </Link>
      )}
      <div className="yupper-card rounded-card border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-ink-800 sm:p-8">
        {eyebrow && (
          <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-coral-600 dark:text-coral-400">
            {eyebrow}
          </span>
        )}
        <h1 className="mt-2 font-display text-2xl font-bold text-navy-900 dark:text-white sm:text-[1.7rem]">
          {title}
        </h1>
        {description && (
          <div className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</div>
        )}
        <div className="mt-6">{children}</div>
      </div>
      {footer && <div className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">{footer}</div>}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-control border border-rose-200 bg-rose-50 p-3.5 text-xs leading-5 text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
    >
      {message}
    </div>
  );
}

export function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="rounded-lg px-2 py-1 text-[11px] font-bold text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
      aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
    >
      {visible ? 'Ocultar' : 'Mostrar'}
    </button>
  );
}
