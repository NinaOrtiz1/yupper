import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        'yupper-card rounded-card border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] text-[rgb(var(--theme-text-rgb))] shadow-[0_20px_50px_-35px_rgba(0,0,0,0.18)]',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('border-b border-[rgb(var(--theme-border-rgb))] p-5', className)} {...props} />;
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('p-5', className)} {...props} />;
}
