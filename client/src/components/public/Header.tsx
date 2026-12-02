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
  const { pathname } = useLocation();
  const { user } = useAuth();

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
      className="fixed inset-x-0 top-0 z-50 border-b border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))]/95 shadow-sm backdrop-blur-xl"
    >
      <div className="container-page flex h-[76px] items-center justify-between gap-4">
        <Link to="/" aria-label="YUPPER — Inicio" className="shrink-0">
          <Logo variant="onLight" size="md" />
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Navegación principal">
          {publicNav.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/' || item.to.startsWith('/#')}
              className={({ isActive }) =>
                clsx(
                  'rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors',
                  'text-[rgb(var(--theme-muted-rgb))] hover:bg-[rgb(var(--theme-raised-rgb))] hover:text-[rgb(var(--theme-text-rgb))]',
                  isActive &&
                    item.to !== '/#como-funciona' &&
                    'text-[rgb(var(--theme-text-rgb))]',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {user ? (
            <Link to={roleHome(user)} className={buttonStyles({ size: 'sm', variant: 'secondary' })}>
              <LayoutDashboard className="size-4" aria-hidden />
              Mi panel
            </Link>
          ) : (
            <Link
              to="/iniciar-sesion"
              className={buttonStyles({ size: 'sm', variant: 'ghost' })}
            >
              <LogIn className="size-4" aria-hidden />
              Iniciar sesión
            </Link>
          )}
          <Link
            to={user ? roleHome(user) : '/crear-cuenta'}
            className={buttonStyles({
              size: 'sm',
              variant: 'primary',
              className: 'whitespace-nowrap',
            })}
          >
            {user ? 'Ir a mi panel' : 'Crear cuenta'}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            className="grid size-10 place-items-center rounded-xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--theme-text-rgb))] transition"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden">
          <div className="fixed inset-0 top-[76px] bg-black/35 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative max-h-[calc(100vh-76px)] overflow-y-auto border-t border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] px-5 pb-8 pt-4 shadow-xl">
            <nav className="flex flex-col" aria-label="Navegación móvil">
              {publicNav.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="border-b border-[rgb(var(--theme-border-rgb))] py-3.5 text-sm font-semibold text-[rgb(var(--theme-text-rgb))] transition-colors hover:text-[rgb(var(--brand-yellow-ink))]"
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
                to={user ? roleHome(user) : '/crear-cuenta'}
                onClick={() => setOpen(false)}
                className={buttonStyles({ variant: 'primary', fullWidth: true })}
              >
                {user ? 'Ir a mi panel' : 'Crear cuenta'} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <p className="mt-5 text-center text-[11px] text-slate-400">
              YUPPER se puede usar desde el navegador.
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
