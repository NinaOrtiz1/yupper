import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Error de interfaz YUPPER', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-mist px-6 dark:bg-ink-900">
          <div className="max-w-md text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
              <TriangleAlert className="size-7" aria-hidden />
            </div>
            <h1 className="mt-5 font-display text-2xl font-bold text-navy-900 dark:text-white">
              Algo no salió como esperábamos
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Recarga la página para continuar. Si el problema persiste, reporta la incidencia al equipo.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-control bg-coral-500 px-5 text-sm font-semibold text-navy-950 transition hover:bg-coral-400"
            >
              <RefreshCw className="size-4" aria-hidden /> Recargar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
