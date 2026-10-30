import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { clsx } from 'clsx';

export function Breadcrumbs({
  items,
  dark = false,
}: {
  items: { label: string; to?: string }[];
  dark?: boolean;
}) {
  return (
    <nav aria-label="Ruta de navegación" className="mb-5">
      <ol
        className={clsx(
          'flex flex-wrap items-center gap-1.5 text-xs font-medium',
          dark ? 'text-slate-400' : 'text-slate-400',
        )}
      >
        <li>
          <Link
            to="/"
            className={clsx(
              'inline-flex items-center gap-1 transition',
              dark ? 'hover:text-white' : 'hover:text-navy-900 dark:hover:text-white',
            )}
          >
            <Home className="size-3.5" aria-hidden />
            <span className="sr-only">Inicio</span>
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <ChevronRight
              className={clsx('size-3.5', dark ? 'text-slate-600' : 'text-slate-300 dark:text-slate-600')}
              aria-hidden
            />
            {item.to && index < items.length - 1 ? (
              <Link
                to={item.to}
                className={clsx('transition', dark ? 'hover:text-white' : 'hover:text-navy-900 dark:hover:text-white')}
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className={dark ? 'text-slate-200' : 'text-slate-600 dark:text-slate-300'}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
