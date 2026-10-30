import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass, SearchX } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Logo } from '@/components/Logo';
import { buttonStyles } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <>
      <Seo
        title="Página no encontrada — YUPPER"
        description="La página que buscas no existe o cambió de dirección."
        noindex
      />
      <section className="hero-shell relative flex min-h-screen items-center overflow-hidden py-24">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
        <div
          className="pointer-events-none absolute -right-24 top-1/4 size-80 rounded-full bg-coral-500/15 blur-[100px]"
          aria-hidden
        />
        <div className="container-page relative">
          <div className="mx-auto max-w-xl text-center">
            <Link to="/" className="inline-flex justify-center" aria-label="YUPPER — Inicio">
              <Logo variant="onDark" size="lg" />
            </Link>
            <p className="mt-8 font-display text-[7rem] font-bold leading-none tracking-tighter text-white/10 sm:text-[9rem]">
              404
            </p>
            <div className="-mt-10">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-white/15 bg-white/10 text-cyan-300 backdrop-blur">
                <SearchX className="size-7" aria-hidden />
              </span>
              <h1 className="mt-5 font-display text-3xl font-bold text-white">Esta página no existe.</h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-300">
                Es posible que el enlace haya cambiado o que el contenido ya no esté disponible. Puedes
                volver al inicio o explorar los servicios de YUPPER.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
                <Link to="/" className={buttonStyles({ variant: 'primary', size: 'md' })}>
                  <ArrowLeft className="size-4" aria-hidden /> Volver al inicio
                </Link>
                <Link to="/servicios" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                  <Compass className="size-4" aria-hidden /> Explorar servicios
                </Link>
              </div>
              <Link
                to="/contacto"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-white"
              >
                ¿Necesitas ayuda? Contactar <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
