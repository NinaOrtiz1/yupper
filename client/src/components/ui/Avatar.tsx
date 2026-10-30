import { clsx } from 'clsx';
import { initials } from '@/lib/format';

export function Avatar({
  firstName,
  lastName,
  src,
  size = 'md',
  className,
}: {
  firstName?: string;
  lastName?: string;
  src?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const sizes = {
    xs: 'size-7 text-[10px]',
    sm: 'size-9 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-14 text-base',
    xl: 'size-20 text-xl',
  };
  if (src) {
    return (
      <img
        src={src}
        alt={`${firstName ?? ''} ${lastName ?? ''}`.trim() || 'Avatar'}
        className={clsx('shrink-0 rounded-full object-cover ring-2 ring-white/70 dark:ring-white/10', sizes[size], className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={clsx(
        'inline-grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-navy-800 to-navy-950 font-bold uppercase text-white ring-2 ring-white/70 dark:from-cyan-500 dark:to-navy-700 dark:ring-white/10',
        sizes[size],
        className,
      )}
    >
      {initials(firstName, lastName)}
    </span>
  );
}
