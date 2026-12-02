import { Link } from 'react-router-dom';
import { ArrowRight, Bell, MonitorSmartphone, QrCode, Smartphone, Sparkles } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/public/PageHero';
import { DownloadCard } from '@/components/public/DownloadCard';
import { Accordion } from '@/components/public/Accordion';
import { CtaBand } from '@/components/public/CtaBand';
import { buttonStyles } from '@/components/ui/Button';
import { useContent } from '@/hooks/usePublicData';
import { appStoreDriverReady, appStoreReady } from '@/config/site';

const steps = [
  {
    icon: MonitorSmartphone,
    title: 'Usa YUPPER desde el navegador',
    text: 'La plataforma está disponible desde cualquier navegador.',
  },
  {
    icon: Bell,
    title: 'Elige tu aplicación',
    text: 'Hay opciones separadas para clientes y socios; cada una tiene su enlace y código QR.',
  },
  {
    icon: QrCode,
    title: 'Abre Google Play',
    text: 'Usa el botón o escanea el QR de la ficha oficial configurada para tu aplicación.',
  },
];

const faqs = [
  {
    question: '¿La aplicación ya está disponible en Google Play?',
    answer: appStoreReady && appStoreDriverReady
      ? 'Hay enlaces configurados para las aplicaciones de clientes y socios. Usa el botón o el código QR correspondiente para abrir la ficha de Google Play.'
      : 'La página habilita por separado el botón y el código QR de cada aplicación cuando su enlace oficial válido está configurado.',
  },
  {
    question: '¿Puedo usar YUPPER sin instalar la aplicación?',
    answer:
      'Sí. Puedes acceder desde el navegador a las funciones disponibles sin instalar una aplicación.',
  },
  {
    question: '¿El código QR ya funciona?',
    answer: appStoreReady && appStoreDriverReady
      ? 'Los códigos QR visibles abren las fichas de Google Play configuradas para clientes y socios.'
      : 'Cada código QR se muestra únicamente cuando existe un enlace válido configurado para esa aplicación.',
  },
  {
    question: '¿La cuenta de la app será la misma que en la web?',
    answer:
      'La plataforma está diseñada para compartir identidad y cuenta entre la experiencia web y la aplicación móvil.',
  },
];

export function DownloadPage() {
  const { content } = useContent();

  return (
    <>
      <Seo
        title="Descargar — YUPPER"
        description="Descarga las aplicaciones YUPPER para clientes y socios o accede a la plataforma desde el navegador."
        path="/descargar"
      />
      <PageHero
        eyebrow="Descargar"
        title="YUPPER para clientes y socios."
        description="Elige la aplicación correspondiente a tu cuenta, abre su enlace oficial de Google Play o escanea el código QR. YUPPER Web también está disponible desde el navegador."
        breadcrumbs={[{ label: 'Descargar' }]}
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/app" className={buttonStyles({ variant: 'primary', size: 'md' })}>
            Usar YUPPER <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link to="/novedades" className={buttonStyles({ variant: 'outline', size: 'md' })}>
            Ver novedades
          </Link>
        </div>
      </PageHero>

      <section className="hero-shell relative overflow-hidden py-16 sm:py-20">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
        <div className="container-page relative">
          <Reveal>
            <DownloadCard />
          </Reveal>
          {content.download?.note && (
            <p className="mt-4 text-center text-[11px] text-slate-400">{content.download.note}</p>
          )}
        </div>
      </section>

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">
                <Sparkles className="size-3.5 text-coral-500" aria-hidden /> Cómo empezar
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 dark:text-white sm:text-4xl">
                Tres pasos, sin promesas que no podamos cumplir.
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
                Los enlaces y códigos QR corresponden a las aplicaciones de clientes y socios. También puedes
                usar la plataforma web desde el navegador.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 80}>
                <div className="relative h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-ink-800">
                  <span className="absolute right-5 top-4 font-display text-4xl font-bold text-slate-100 dark:text-white/5">
                    0{index + 1}
                  </span>
                  <span className="grid size-11 place-items-center rounded-xl bg-navy-50 text-navy-700 dark:bg-white/5 dark:text-cyan-300">
                    <step.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="relative mt-4 text-base font-bold text-navy-900 dark:text-white">{step.title}</h3>
                  <p className="relative mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={160}>
            <div className="mt-12 mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-ink-800">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-coral-500/10 text-coral-500">
                  <Smartphone className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-bold text-navy-900 dark:text-white">
                    ¿Buscas acceso desde el navegador?
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    YUPPER Web está disponible sin instalar una aplicación. Para Android, elige el acceso de
                    cliente o socio en esta página.
                  </p>
                  <Link
                    to="/app"
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white"
                  >
                    Usar YUPPER Web <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-pad border-y border-slate-200 bg-white dark:border-white/10 dark:bg-ink-800/40">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <span className="eyebrow">Preguntas</span>
            <h2 className="mt-4 font-display text-3xl font-bold text-navy-900 dark:text-white">
              Sobre la descarga y la app.
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
              Respuestas sobre las aplicaciones YUPPER para clientes y socios, sus códigos QR y el acceso web.
            </p>
            <Link to="/preguntas-frecuentes" className={buttonStyles({ variant: 'outline', size: 'md', className: 'mt-6' })}>
              Ver todas las preguntas <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <Accordion items={faqs} defaultOpen={0} />
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="YUPPER desde la web o la aplicación."
        description="Crea tu cuenta y accede desde el navegador o desde la aplicación que corresponde a tu rol."
        primaryLabel="Usar YUPPER"
        primaryTo="/app"
        secondaryLabel="Crear cuenta"
        secondaryTo="/crear-cuenta"
      />
    </>
  );
}
