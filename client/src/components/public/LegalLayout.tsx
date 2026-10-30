import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, FileText } from 'lucide-react';
import { PageHero } from './PageHero';
import { Reveal } from '@/components/Reveal';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

export function LegalLayout({
  eyebrow,
  title,
  description,
  sections,
  updatedLabel = 'Versión de revisión interna',
}: {
  eyebrow: string;
  title: string;
  description: string;
  sections: LegalSection[];
  updatedLabel?: string;
}) {
  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
        breadcrumbs={[{ label: eyebrow }]}
      >
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-bold text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle className="size-3.5" aria-hidden /> Documento en revisión
          </span>
          <span>{updatedLabel}</span>
        </div>
      </PageHero>

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-14">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-ink-800">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                <FileText className="size-3.5" aria-hidden /> Contenido
              </p>
              <nav aria-label="Índice del documento" className="mt-3">
                <ol className="space-y-1.5">
                  {sections.map((section, index) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="flex gap-2 rounded-lg px-2 py-1.5 text-xs leading-5 text-slate-600 transition hover:bg-slate-50 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                      >
                        <span className="font-semibold text-slate-400">{index + 1}.</span>
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="mt-4 border-t border-slate-100 pt-4 dark:border-white/5">
                <Link
                  to="/contacto"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-coral-600 hover:underline dark:text-coral-400"
                >
                  ¿Dudas sobre este documento? <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          </aside>

          <div>
            <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-5 text-xs leading-6 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <p>
                <strong className="font-bold">Aviso importante.</strong> Este documento es una base de
                trabajo y no constituye la versión legal definitiva. La identificación del responsable,
                los plazos de conservación, la jurisdicción y los canales formales se completarán con la
                información oficial de YUPPER antes de la operación comercial.
              </p>
            </div>

            <div className="space-y-5">
              {sections.map((section, index) => (
                <Reveal key={section.id}>
                  <section
                    id={section.id}
                    className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-ink-800 sm:p-8"
                  >
                    <h2 className="flex items-start gap-3 font-display text-lg font-bold text-navy-900 dark:text-white">
                      <span className="mt-0.5 text-sm font-bold text-coral-500">{String(index + 1).padStart(2, '0')}</span>
                      {section.title}
                    </h2>
                    <div className="prose-yupper mt-3 max-w-none">{section.body}</div>
                  </section>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
