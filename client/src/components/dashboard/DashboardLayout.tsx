import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  LogOut,
  Menu,
  Bell,
  X,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/ui/Avatar';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/hooks/usePublicData';
import { dashboardNav, roleFeature, roleLabels } from '@/lib/dashboardNav';
import { humanRole } from '@/lib/format';

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();
  if (!user) return null;
  const groups = dashboardNav(user.role);
  const feature = roleFeature[user.role];

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[76px] shrink-0 items-center border-b border-[rgb(var(--theme-border-rgb))] px-5">
        <Link to="/" aria-label="YUPPER — Inicio" onClick={onNavigate}>
          <Logo size="md" />
        </Link>
      </div>

      <div className="border-b border-[rgb(var(--theme-border-rgb))] px-4 py-4">
        <div className="flex items-center gap-3 rounded-xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[rgb(var(--brand-yellow-rgb))] text-[rgb(var(--brand-black-rgb))]">
            <feature.icon className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[rgb(var(--theme-text-rgb))]">{feature.label}</p>
            <p className="truncate text-[10px] text-[rgb(var(--theme-muted-rgb))]">{feature.hint}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Navegación del panel">
        <div className="space-y-5">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[rgb(var(--theme-muted-rgb))]">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      clsx(
                        'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                        isActive
                          ? 'border border-[rgb(var(--brand-yellow-rgb)/0.45)] bg-[rgb(var(--brand-yellow-rgb)/0.16)] text-[rgb(var(--brand-yellow-ink))] shadow-[0_12px_24px_-18px_rgba(15,23,42,0.25)] dark:text-[rgb(var(--brand-yellow-rgb))]'
                          : 'text-[rgb(var(--theme-muted-rgb))] hover:bg-[rgb(var(--theme-raised-rgb))] hover:text-[rgb(var(--theme-text-rgb))]',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          className={clsx('size-4 shrink-0', !isActive && 'text-[rgb(var(--theme-muted-rgb))] group-hover:text-[rgb(var(--theme-text-rgb))]')}
                          aria-hidden
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>
      </nav>

      <div className="shrink-0 border-t border-[rgb(var(--theme-border-rgb))] p-3">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold text-[rgb(var(--theme-muted-rgb))] transition hover:bg-[rgb(var(--theme-raised-rgb))] hover:text-[rgb(var(--theme-text-rgb))]"
        >
          Volver al sitio
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
        <div className="mt-1 flex items-center justify-between px-1 py-1">
          <span className="text-[10px] text-[rgb(var(--theme-muted-rgb))]">© {new Date().getFullYear()} YUPPER</span>
          <ThemeToggle className="size-8" />
        </div>
      </div>
    </div>
  );
}

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const notifications = useNotifications(Boolean(user), 1);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  if (!user) return null;

  const groups = dashboardNav(user.role);
  const activeItem = groups
    .flatMap((group) => group.items)
    .find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)));
  const unread = notifications.data?.unread ?? 0;

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="dashboard-shell min-h-screen bg-[rgb(var(--theme-page-rgb))] text-[rgb(var(--theme-text-rgb))] lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="hidden border-r border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] backdrop-blur-xl lg:sticky lg:top-0 lg:block lg:h-screen">
        <SidebarContent />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Menú del panel">
          <button
            type="button"
            className="absolute inset-0 bg-ink-900/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-label="Cerrar menú"
          />
          <aside className="yupper-drawer relative h-full w-[84%] max-w-[300px] border-r border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] shadow-card">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-3 top-4 z-10 grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="Cerrar menú"
            >
              <X className="size-5" aria-hidden />
            </button>
            <SidebarContent onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-40 border-b border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-page-rgb))]/95 backdrop-blur-xl">
          <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="grid size-10 place-items-center rounded-xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--theme-text-rgb))] transition hover:bg-[rgb(var(--theme-surface-rgb))] lg:hidden"
                aria-label="Abrir menú"
              >
                <Menu className="size-5" aria-hidden />
              </button>
              <div className="min-w-0">
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--theme-muted-rgb))]">
                  YUPPER · {roleLabels[user.role]}
                </p>
                <p className="truncate text-sm font-bold text-[rgb(var(--theme-text-rgb))]">{activeItem?.label ?? 'Panel principal'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/app/notificaciones"
                className="relative grid size-10 place-items-center rounded-xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--theme-text-rgb))] transition hover:bg-[rgb(var(--theme-surface-rgb))]"
                aria-label={unread > 0 ? `${unread} notificaciones sin leer` : 'Notificaciones'}
              >
                <Bell className="size-[18px]" aria-hidden />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-coral-500 px-1 text-[10px] font-bold leading-5 text-navy-950 ring-2 ring-white dark:ring-ink-900">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>
              <ThemeToggle className="hidden sm:grid" />

              <details className="group relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] p-1 pr-2 transition hover:bg-[rgb(var(--theme-surface-rgb))] [&::-webkit-details-marker]:hidden">
                  <Avatar firstName={user.firstName} lastName={user.lastName} src={user.avatarUrl} size="sm" />
                  <span className="hidden max-w-[120px] truncate text-xs font-bold text-[rgb(var(--theme-text-rgb))] sm:block">
                    {user.firstName} {user.lastName}
                  </span>
                  <ChevronDown className="size-3.5 text-[rgb(var(--theme-muted-rgb))] transition group-open:rotate-180" aria-hidden />
                </summary>
                <div className="absolute right-0 top-[calc(100%+8px)] w-64 overflow-hidden rounded-2xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] shadow-card">
                  <div className="border-b border-[rgb(var(--theme-border-rgb))] p-4">
                    <p className="truncate text-sm font-bold text-[rgb(var(--theme-text-rgb))]">{user.firstName} {user.lastName}</p>
                    <p className="truncate text-xs text-[rgb(var(--theme-muted-rgb))]">{user.email}</p>
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-[rgb(var(--brand-yellow-rgb))]">{humanRole(user.role)}</p>
                  </div>
                  <div className="p-2">
                    <Link
                      to="/app/cuenta"
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-[rgb(var(--theme-text-rgb))] hover:bg-[rgb(var(--theme-raised-rgb))]"
                    >
                      Mi cuenta
                    </Link>
                    <Link
                      to="/app/notificaciones"
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-[rgb(var(--theme-text-rgb))] hover:bg-[rgb(var(--theme-raised-rgb))]"
                    >
                      Notificaciones
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        className="block rounded-lg px-3 py-2 text-sm font-semibold text-[rgb(var(--theme-text-rgb))] hover:bg-[rgb(var(--theme-raised-rgb))]"
                      >
                        Administración
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-rose-500 transition hover:bg-rose-500/5 disabled:opacity-50"
                    >
                      <LogOut className="size-4" aria-hidden />
                      {loggingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
                    </button>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
