import { clsx } from 'clsx';

export function Logo({
  variant = 'onLight',
  size = 'md',
  className,
}: {
  variant?: 'onLight' | 'onDark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const sizes = {
    sm: { icon: 'size-6', text: 'text-base', gap: 'gap-1' },
    md: { icon: 'size-8', text: 'text-lg', gap: 'gap-1.5' },
    lg: { icon: 'size-10', text: 'text-xl', gap: 'gap-2' },
    xl: { icon: 'size-12', text: 'text-2xl', gap: 'gap-2' },
  };
  const sizeClasses = sizes[size];
  return (
    <span
      className={clsx(
        'inline-flex items-center justify-center',
        sizeClasses.gap,
        variant === 'onDark' && 'rounded-xl bg-white/95 px-2.5 py-1.5 shadow-sm',
        className,
      )}
    >
      <img
        src="/assets/brand/icon.png"
        alt=""
        className={clsx(sizeClasses.icon, 'shrink-0 object-contain')}
        width={1024}
        height={1024}
      />
      <span
        className={clsx(
          'font-display font-extrabold tracking-[-0.06em]',
          variant === 'onDark' ? 'text-navy-900' : 'text-navy-900 dark:text-white',
          sizeClasses.text,
        )}
      >
        YUPPER
      </span>
    </span>
  );
}
