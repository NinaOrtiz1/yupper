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
import { appStoreReady } from '@/config/site';

const steps = [
  {
    icon: MonitorSmartphone,
    title: 'Usa YUPPER Web hoy',
    text: 'La plataforma web ya está disponible y comparte la misma cuenta que tendrá la aplicación.',
  },
  {
    icon: Bell,
    title: 'Sigue las novedades',
    text: 'La publicación de la aplicación se anunciará en la sección de novedades del sitio.',
  },
  {
    icon: QrCode,
    title: 'Escanea el QR cuando esté listo',
    text: 'Al configurar la URL oficial de Google Play, el código QR se generará automáticamente.',
  },
];

const faqs = [
  {
    question: '¿La aplicación ya está disponible en Google Play?',
    answer: appStoreReady
      ? 'Sí. Puedes utilizar el botón o el código QR de esta página para acceder a la ficha oficial en Google Play.'
      : 'Todavía no. La aplicación Android está en preparación. Cuando la ficha oficial esté publicada, el enlace y el código QR se habilitarán automáticamente.',
  },
  {
    question: '¿Puedo usar YUPPER sin instalar la aplicación?',
    answer:
      'Sí. YUPPER Web ofrece acceso desde el navegador a las funciones disponibles de la plataforma, sin necesidad de instalar la aplicación.',
  },
  {
    question: '¿El código QR ya funciona?',
    answer: appStoreReady
      ? 'Sí. El código QR apunta a la URL oficial configurada para Google Play.'
      : 'No. El código QR solo se muestra cuando existe una URL válida configurada para Google Play. Evitamos publicar enlaces o códigos que no funcionen.',
  },
  {
    question: '¿La cuenta de la app será la misma que en la web?',
    answer:
      'La plataforma está diseñada para compartir identidad y cuenta entre la aplicación móvil y YUPPER Web.',
  },
];

export function DownloadPage() {
  const { content } = useContent();

  return (
    <>
      <Seo
        title="Descargar — YUPPER"
        description="Conoce el estado de la aplicación Android de YUPPER y accede a YUPPER Web desde cualquier dispositivo."
        path="/descargar"
      />
      <PageHero
        eyebrow="Descargar"
        title="YUPPER en tu teléfono y en la web."
        description="La aplicación Android está en preparación. Mientras tanto, YUPPER Web permite acceder a la plataforma desde cualquier navegador."
        breadcrumbs={[{ label: 'Descargar' }]}
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/app" className={buttonStyles({ variant: 'primary', size: 'md' })}>
            Usar YUPPER Web <ArrowRight className="size-4" aria-hidden />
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
                Publicamos únicamente enlaces disponibles. Si la app aún no está lista, te mostramos el
                estado real y cómo usar la plataforma web.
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
                    ¿Buscas la aplicación móvil?
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    No publicamos botones de descarga que no funcionen ni enlaces de tiendas no oficiales.
                    Cuando la aplicación esté disponible, esta página mostrará el acceso oficial.
                  </p>
                  <Link
                    to="/contacto"
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white"
                  >
                    Consultar estado de la app <ArrowRight className="size-3.5" aria-hidden />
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
              Respuestas claras sobre el estado de la aplicación móvil y el uso de YUPPER Web.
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
        title="Mientras llega la app, la web ya está lista."
        description="Crea tu cuenta y accede a YUPPER Web desde cualquier dispositivo."
        primaryLabel="Usar YUPPER Web"
        primaryTo="/app"
        secondaryLabel="Crear cuenta"
        secondaryTo="/crear-cuenta"
      />
    </>
  );
}
