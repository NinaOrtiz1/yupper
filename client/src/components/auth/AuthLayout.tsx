import { Link, Navigate, Outlet } from 'react-router-dom';
import { ArrowLeft, Check, MonitorSmartphone, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/context/AuthContext';
import { roleHome } from '@/lib/roles';

export function AuthLayout() {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to={roleHome(user)} replace />;
  }

  return (
    <div className="min-h-screen bg-mist dark:bg-ink-900 lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden lg:flex lg:flex-col">
        <div className="hero-shell absolute inset-0" aria-hidden />
        <img
          src="/assets/images/auth-bg.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover opacity-20 mix-blend-luminosity"
          aria-hidden
        />
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
        <div
          className="pointer-events-none absolute -left-24 bottom-10 size-80 rounded-full bg-cyan-500/15 blur-[100px]"
          aria-hidden
        />

        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Link to="/" aria-label="YUPPER — Inicio">
            <Logo variant="onDark" size="lg" />
          </Link>

          <div className="max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-200 backdrop-blur">
              <Sparkles className="size-3.5 text-gold-400" aria-hidden /> YUPPER Web
            </span>
            <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] text-white xl:text-[2.9rem]">
              Todo lo que necesitas, en un solo lugar.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Accede a tu cuenta para gestionar servicios, solicitudes y herramientas según tu rol dentro
              del ecosistema YUPPER.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                { icon: MonitorSmartphone, text: 'Experiencia adaptable a cualquier dispositivo' },
                { icon: ShieldCheck, text: 'Sesión protegida y permisos verificados' },
                { icon: Smartphone, text: 'La misma cuenta para la web y la futura app' },
              ].map((item) => (
                <li key={item.text} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <span className="grid size-7 place-items-center rounded-lg bg-white/10 text-cyan-300">
                    <item.icon className="size-3.5" aria-hidden />
                  </span>
                  {item.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-6">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Check className="size-4 text-emerald-400" aria-hidden />
              YUPPER Web disponible
            </div>
            <div className="flex items-center gap-3">
              <img
                src="/assets/brand/icon.png"
                alt=""
                className="size-9 rounded-xl"
                width={36}
                height={36}
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">App Android</p>
                <p className="text-xs font-semibold text-white">Próximamente</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200/70 px-5 py-4 dark:border-white/10 sm:px-8">
          <Link to="/" className="lg:hidden" aria-label="YUPPER — Inicio">
            <Logo size="sm" />
          </Link>
          <Link
            to="/"
            className="hidden items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-navy-900 dark:text-slate-400 dark:hover:text-white lg:inline-flex"
          >
            <ArrowLeft className="size-4" aria-hidden /> Volver al sitio
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-navy-900 dark:text-slate-400 dark:hover:text-white lg:hidden"
            >
              <ArrowLeft className="size-3.5" aria-hidden /> Inicio
            </Link>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-slate-200/70 px-5 py-5 dark:border-white/10 sm:px-8">
          <div className="mx-auto flex max-w-md flex-col items-center justify-between gap-2 text-[11px] text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} YUPPER</p>
            <div className="flex gap-4">
              <Link to="/privacidad" className="transition hover:text-navy-900 dark:hover:text-white">
                Privacidad
              </Link>
              <Link to="/terminos" className="transition hover:text-navy-900 dark:hover:text-white">
                Términos
              </Link>
              <Link to="/ayuda" className="transition hover:text-navy-900 dark:hover:text-white">
                Ayuda
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
