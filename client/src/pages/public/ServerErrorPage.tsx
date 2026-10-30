import { Link } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { buttonStyles } from '@/components/ui/Button';

export function ServerErrorPage() {
  return (
    <>
      <Seo
        title="Error del sitio — YUPPER"
        description="Ocurrió un problema al cargar esta página."
        noindex
      />
      <section className="flex min-h-[70vh] items-center bg-mist py-24 dark:bg-ink-900">
        <div className="container-page max-w-xl text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-coral-50 text-coral-500 dark:bg-coral-500/10">
            <AlertTriangle className="size-7" aria-hidden />
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold text-navy-900 dark:text-white">
            Algo no salió como esperábamos.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500 dark:text-slate-400">
            El sitio encontró un problema inesperado. Puedes recargar la página o volver al inicio. Si el
            error continúa, repórtalo mediante el formulario de contacto.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={buttonStyles({ variant: 'primary', size: 'md' })}
            >
              <RefreshCw className="size-4" aria-hidden /> Recargar página
            </button>
            <Link to="/" className={buttonStyles({ variant: 'outline', size: 'md' })}>
              <Home className="size-4" aria-hidden /> Volver al inicio
            </Link>
          </div>
          <Link
            to="/contacto"
            className="mt-5 inline-block text-xs font-semibold text-slate-400 transition hover:text-navy-900 dark:hover:text-white"
          >
            Reportar el problema
          </Link>
        </div>
      </section>
    </>
  );
}
