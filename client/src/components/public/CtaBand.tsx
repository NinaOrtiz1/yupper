import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { buttonStyles } from '@/components/ui/Button';

export function CtaBand({
  title = 'Tu lugar en el ecosistema YUPPER comienza hoy.',
  description = 'Crea tu cuenta como cliente, conductor o comercio y accede a YUPPER Web desde cualquier dispositivo.',
  primaryLabel = 'Crear cuenta',
  primaryTo = '/crear-cuenta',
  secondaryLabel = 'Iniciar sesión',
  secondaryTo = '/iniciar-sesion',
}: {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}) {
  return (
    <section className="bg-mist py-16 dark:bg-ink-900">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] bg-black p-8 text-white shadow-card sm:p-11">
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
          <div
            className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-gold-400/20 blur-3xl"
            aria-hidden
          />
          <div className="relative grid items-center gap-7 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="max-w-xl font-display text-2xl font-bold leading-tight sm:text-3xl">{title}</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/80">{description}</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
              <Link
                to={primaryTo}
                className={buttonStyles({
                  variant: 'primary',
                  size: 'md',
                })}
              >
                {primaryLabel} <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                to={secondaryTo}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur transition hover:border-coral-400 hover:bg-white/20"
              >
                {secondaryLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
