import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, LogIn, Menu, X } from 'lucide-react';
import { clsx } from 'clsx';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { buttonStyles } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { publicNav } from '@/config/site';
import { roleHome } from '@/lib/roles';

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isHome = pathname === '/';
  const transparent = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header
      className={clsx(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        transparent
          ? 'bg-transparent'
          : 'border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-ink-900/85',
      )}
    >
      <div className="container-page flex h-[76px] items-center justify-between gap-4">
        <Link to="/" aria-label="YUPPER — Inicio" className="shrink-0">
          <Logo variant={transparent ? 'onDark' : 'onLight'} size="md" />
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Navegación principal">
          {publicNav.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                clsx(
                  'rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors',
                  transparent
                    ? 'text-white/75 hover:bg-white/10 hover:text-white'
                    : 'text-slate-600 hover:bg-navy-900/5 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white',
                  isActive &&
                    item.to !== '/#que-es-yupper' &&
                    item.to !== '/#beneficios' &&
                    (transparent ? 'text-white' : 'text-navy-900 dark:text-white'),
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle invert={transparent} />
          {user ? (
            <Link to={roleHome(user)} className={buttonStyles({ size: 'sm', variant: 'secondary' })}>
              <LayoutDashboard className="size-4" aria-hidden />
              Mi panel
            </Link>
          ) : (
            <Link
              to="/iniciar-sesion"
              className={buttonStyles({
                size: 'sm',
                variant: 'ghost',
                className: transparent ? 'text-white hover:bg-white/10' : undefined,
              })}
            >
              <LogIn className="size-4" aria-hidden />
              Iniciar sesión
            </Link>
          )}
          <Link
            to={user ? roleHome(user) : '/app'}
            className={buttonStyles({
              size: 'sm',
              variant: 'primary',
              className: 'whitespace-nowrap',
            })}
          >
            {user ? 'Usar YUPPER Web' : 'Usar YUPPER Web'}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle invert={transparent} />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            className={clsx(
              'grid size-10 place-items-center rounded-xl border transition',
              transparent
                ? 'border-white/15 bg-white/5 text-white'
                : 'border-slate-200 bg-white/70 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-white',
            )}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden">
          <div className="fixed inset-0 top-[76px] bg-ink-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative max-h-[calc(100vh-76px)] overflow-y-auto border-t border-slate-200 bg-white px-5 pb-8 pt-4 shadow-xl dark:border-white/10 dark:bg-ink-900">
            <nav className="flex flex-col" aria-label="Navegación móvil">
              {publicNav.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="border-b border-slate-100 py-3.5 text-sm font-semibold text-navy-900 transition-colors hover:text-coral-700 dark:border-white/5 dark:text-white dark:hover:text-coral-300"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-5 grid gap-2">
              {user ? (
                <Link
                  to={roleHome(user)}
                  onClick={() => setOpen(false)}
                  className={buttonStyles({ variant: 'secondary', fullWidth: true })}
                >
                  <LayoutDashboard className="size-4" aria-hidden /> Ir a mi panel
                </Link>
              ) : (
                <Link
                  to="/iniciar-sesion"
                  onClick={() => setOpen(false)}
                  className={buttonStyles({ variant: 'outline', fullWidth: true })}
                >
                  <LogIn className="size-4" aria-hidden /> Iniciar sesión
                </Link>
              )}
              <Link
                to={user ? roleHome(user) : '/app'}
                onClick={() => setOpen(false)}
                className={buttonStyles({ variant: 'primary', fullWidth: true })}
              >
                Usar YUPPER Web <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <p className="mt-5 text-center text-[11px] text-slate-400">
              Aplicación Android: próximamente disponible.
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
