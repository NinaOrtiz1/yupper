import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { clsx } from 'clsx';

const controlBase =
  'w-full rounded-control border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-field-rgb))] px-4 py-3 text-base text-[rgb(var(--theme-text-rgb))] shadow-sm outline-none transition placeholder:text-[rgb(var(--theme-muted-rgb))] focus:border-[rgb(var(--brand-yellow-rgb))] focus:ring-4 focus:ring-[rgb(var(--brand-yellow-rgb)/0.18)] disabled:cursor-not-allowed disabled:bg-[rgb(var(--theme-raised-rgb))] disabled:text-[rgb(var(--theme-muted-rgb))]';

function fieldClasses(error?: string) {
  return clsx(
    controlBase,
    error
      ? 'border-rose-500 focus:border-rose-600 focus:ring-rose-500/15'
      : 'border-slate-200 dark:border-white/10',
  );
}

export function FieldShell({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="flex items-center gap-1 text-[1rem] font-semibold text-[rgb(var(--theme-text-rgb))]">
        {label}
        {required && <span className="text-[rgb(var(--brand-yellow-rgb))]" aria-hidden>*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-xs text-[rgb(var(--theme-muted-rgb))]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leftIcon, rightSlot, className, id, required, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <FieldShell label={label} htmlFor={inputId} error={error} hint={hint} required={required}>
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          className={clsx(
            fieldClasses(error),
            'h-11',
            leftIcon && 'pl-10',
            rightSlot && 'pr-11',
            className,
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...props}
        />
        {rightSlot && <span className="absolute right-1.5 top-1/2 -translate-y-1/2">{rightSlot}</span>}
      </div>
    </FieldShell>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, className, id, required, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <FieldShell label={label} htmlFor={inputId} error={error} hint={hint} required={required}>
      <textarea
        ref={ref}
        id={inputId}
        required={required}
        className={clsx(fieldClasses(error), 'min-h-28 py-3', className)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        {...props}
      />
    </FieldShell>
  );
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, className, id, required, children, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <FieldShell label={label} htmlFor={inputId} error={error} hint={hint} required={required}>
      <select
        ref={ref}
        id={inputId}
        required={required}
        className={clsx(fieldClasses(error), 'h-11', className)}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
});
