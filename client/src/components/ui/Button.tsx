import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'subtle';
type Size = 'sm' | 'md' | 'lg';

const base =
  'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-control font-semibold leading-none tracking-[-0.01em] shadow-[0_12px_24px_-18px_rgba(15,23,42,0.35)] transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--brand-yellow-rgb))] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 disabled:saturate-50 dark:focus-visible:ring-offset-[#0B0D12]';

const variants: Record<Variant, string> = {
  primary:
    'bg-[rgb(var(--brand-yellow-rgb))] text-[rgb(var(--brand-black-rgb))] shadow-[0_12px_24px_-16px_rgba(15,23,42,0.4)] hover:-translate-y-0.5 hover:bg-[var(--brand-yellow-dark)] hover:shadow-[0_16px_30px_-18px_rgba(15,23,42,0.45)] active:translate-y-0 active:scale-[.99]',
  secondary:
    'border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-field-rgb))] text-[rgb(var(--theme-text-rgb))] shadow-[0_12px_24px_-18px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 hover:border-[rgb(var(--brand-yellow-rgb)/0.7)] hover:bg-[rgb(var(--theme-raised-rgb))] active:translate-y-0 active:scale-[.99]',
  outline:
    'border border-[rgb(var(--theme-border-rgb))] bg-transparent text-[rgb(var(--theme-text-rgb))] backdrop-blur-sm hover:-translate-y-0.5 hover:border-[rgb(var(--brand-yellow-rgb))] hover:bg-[rgb(var(--brand-yellow-rgb)/0.08)] hover:text-[rgb(var(--theme-text-rgb))] active:translate-y-0 active:scale-[.985]',
  ghost:
    'border border-[rgb(var(--theme-border-rgb))] bg-transparent text-[rgb(var(--theme-text-rgb))] hover:-translate-y-0.5 hover:border-[rgb(var(--brand-yellow-rgb)/0.7)] hover:bg-[rgb(var(--theme-raised-rgb))] hover:text-[rgb(var(--theme-text-rgb))] active:translate-y-0 active:scale-[.985]',
  danger:
    'bg-[#ef4444] text-white shadow-[0_20px_36px_-22px_rgba(239,68,68,0.9)] hover:-translate-y-0.5 hover:bg-[#dc2626] hover:shadow-[0_25px_42px_-22px_rgba(239,68,68,0.9)] active:translate-y-0 active:scale-[.985]',
  subtle:
    'border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-card-rgb))] text-[rgb(var(--theme-text-rgb))] hover:-translate-y-0.5 hover:border-[rgb(var(--brand-yellow-rgb)/0.7)] hover:bg-[rgb(var(--theme-raised-rgb))] hover:text-[rgb(var(--theme-text-rgb))] active:translate-y-0 active:scale-[.985]',
};

const sizes: Record<Size, string> = {
  sm: 'h-11 px-4 text-[0.95rem]',
  md: 'h-12 px-5 text-[1rem]',
  lg: 'h-14 px-6 text-[1.05rem]',
};

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  className,
  fullWidth,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
  fullWidth?: boolean;
} = {}) {
  return clsx(base, variants[variant], sizes[size], fullWidth && 'w-full', className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant = 'primary',
    size = 'md',
    loading,
    fullWidth,
    leftIcon,
    rightIcon,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonStyles({ variant, size, className, fullWidth })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
});
