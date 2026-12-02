import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  MonitorSmartphone,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { Breadcrumbs } from '@/components/public/Breadcrumbs';
import { ServiceIcon } from '@/components/ServiceIcon';
import { SectionHeading } from '@/components/public/SectionHeading';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { useServices } from '@/hooks/usePublicData';
import { appStoreReady } from '@/config/site';
import { ErrorState, PageLoader } from '@/components/ui/Feedback';
import { NotFoundPage } from './NotFoundPage';

const visuals: Record<string, string> = {
  customer: '/assets/images/illustration-2.png',
  driver: '/assets/images/car.png',
  merchant: '/assets/images/restaurant.png',
  delivery: '/assets/images/delivery.svg',
  food: '/assets/images/food.png',
  fleet: '/assets/images/rent.png',
};

const stepMap: Record<string, { title: string; text: string }[]> = {
  customer: [
    { title: 'Crea tu cuenta', text: 'Regístrate con el rol de cliente desde el formulario público.' },
    { title: 'Inicia sesión', text: 'Accede a YUPPER con tu correo y contraseña.' },
    { title: 'Explora y solicita', text: 'Consulta comercios y envía solicitudes desde tu panel.' },
    { title: 'Da seguimiento', text: 'Revisa estados, historial y notificaciones en tu cuenta.' },
  ],
  driver: [
    { title: 'Regístrate', text: 'Crea una cuenta con el rol de repartidor.' },
    { title: 'Accede al panel', text: 'Inicia sesión y revisa tu estado de disponibilidad.' },
    { title: 'Gestiona servicios', text: 'Consulta solicitudes disponibles o asignadas.' },
    { title: 'Actualiza el estado', text: 'Registra el avance de cada servicio desde el panel.' },
  ],
  merchant: [
    { title: 'Registra tu comercio', text: 'Crea una cuenta y completa los datos del negocio.' },
    { title: 'Revisión administrativa', text: 'El equipo de YUPPER revisa y aprueba la solicitud de comercio.' },
    { title: 'Publica tu catálogo', text: 'Agrega productos, categorías, imágenes y disponibilidad.' },
    { title: 'Atiende solicitudes', text: 'Consulta y actualiza las solicitudes recibidas.' },
  ],
};

function featureParts(feature: string) {
  const upcoming = /\(próximamente\)/i.test(feature);
  return { label: feature.replace(/\s*\(próximamente\)/i, '').trim(), upcoming };
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const { services, isLoading, isError, refetch } = useServices();
  const service = services.find((item) => item.slug === slug);

  if (isLoading) return <PageLoader />;
  if (isError) {
    return (
      <div className="container-page section-pad">
        <ErrorState title="No pudimos cargar este servicio" onRetry={() => { void refetch(); }} />
      </div>
    );
  }
  if (!service) return <NotFoundPage />;

  const pending = service.features.filter((feature) => featureParts(feature).upcoming);
  const available = service.features.filter((feature) => !featureParts(feature).upcoming);
  const steps = stepMap[service.slug];
  const related = services.filter((item) => item.id !== service.id).slice(0, 2);
  const image = visuals[service.slug];

  if (service.status !== 'ACTIVE') {
    return <Navigate to={`/servicios/proximamente/${service.slug}`} replace />;
  }

  return (
    <>
      <Seo
        title={`${service.name} — YUPPER`}
        description={service.shortDescription}
        path={`/servicios/${service.slug}`}
      />

      <section className="hero-shell relative overflow-hidden pb-16 pt-32 text-white sm:pb-20">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="container-page relative">
          <Breadcrumbs
            dark
            items={[
              { label: 'Servicios', to: '/servicios' },
              { label: service.name },
            ]}
          />
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-cyan-300">
                  <ServiceIcon name={service.icon ?? service.slug} className="size-6" />
                </span>
                <Badge tone="success" dot>
                  Disponible en YUPPER
                </Badge>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Ecosistema YUPPER
                </span>
              </div>
              <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] sm:text-5xl">
                {service.slug === 'delivery' ? 'YUPPER' : service.name}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">{service.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/app" className={buttonStyles({ variant: 'primary', size: 'md' })}>
                  Usar YUPPER <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link to="/contacto" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                  Consultar disponibilidad
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/5 p-2 shadow-2xl backdrop-blur">
                {image ? (
                  <img
                    src={image}
                    alt={`Ilustración de ${service.name}`}
                    className={`aspect-[4/3] w-full rounded-2xl ${
                      service.slug === 'delivery'
                        ? 'bg-neutral-900 object-contain p-8 brightness-0 invert'
                        : 'object-cover'
                    }`}
                  />
                ) : (
                  <div className="grid aspect-[4/3] place-items-center rounded-2xl bg-neutral-900 text-[rgb(var(--brand-yellow-rgb))]">
                    <ServiceIcon name={service.icon ?? service.slug} className="size-16" />
                  </div>
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="glass-card">
                  <MonitorSmartphone className="size-5 text-cyan-300" aria-hidden />
                  <p className="mt-2 text-xs font-bold text-white">Acceso web</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Disponible</p>
                </div>
                <div className="glass-card">
                  <Smartphone className="size-5 text-gold-400" aria-hidden />
                  <p className="mt-2 text-xs font-bold text-white">App Android</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Próximamente</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-14">
          <div>
            <Reveal>
              <SectionHeading
                eyebrow="Funciones"
                title="Qué puedes hacer con este servicio."
                description="La disponibilidad exacta de cada función depende del estado de la plataforma y de los permisos de tu cuenta."
              />
            </Reveal>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <Reveal>
                <div className="h-full rounded-2xl border border-emerald-200/70 bg-white p-6 shadow-soft dark:border-emerald-500/20 dark:bg-ink-800">
                  <div className="flex items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <Check className="size-4" aria-hidden />
                    </span>
                    <h3 className="text-sm font-bold text-navy-900 dark:text-white">Disponible ahora</h3>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {available.length > 0 ? (
                      available.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden />
                          {feature}
                        </li>
                      ))
                    ) : (
                      <li className="text-sm text-slate-500">Funciones en preparación.</li>
                    )}
                  </ul>
                </div>
              </Reveal>

              <Reveal delay={80}>
                <div className="h-full rounded-2xl border border-amber-200/70 bg-white p-6 shadow-soft dark:border-amber-500/20 dark:bg-ink-800">
                  <div className="flex items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                      <Clock className="size-4" aria-hidden />
                    </span>
                    <h3 className="text-sm font-bold text-navy-900 dark:text-white">En preparación</h3>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {pending.length > 0 ? (
                      pending.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">
                          <Clock className="mt-0.5 size-4 shrink-0 text-amber-500" aria-hidden />
                          {featureParts(feature).label}
                        </li>
                      ))
                    ) : (
                      <li className="text-sm text-slate-500">Sin funciones pendientes anunciadas.</li>
                    )}
                  </ul>
                  <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-400 dark:border-white/5">
                    Las funciones próximas no tienen fecha de lanzamiento confirmada en esta versión.
                  </p>
                </div>
              </Reveal>
            </div>

            {steps && (
              <Reveal delay={100}>
                <div className="mt-14">
                  <SectionHeading eyebrow="Cómo funciona" title="Un flujo simple, paso a paso." />
                  <ol className="mt-8 grid gap-4 sm:grid-cols-2">
                    {steps.map((step, index) => (
                      <li
                        key={step.title}
                        className="relative rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-ink-800"
                      >
                        <span className="grid size-8 place-items-center rounded-full bg-navy-900 text-xs font-bold text-white dark:bg-white dark:text-navy-900">
                          {index + 1}
                        </span>
                        <h3 className="mt-3 text-sm font-bold text-navy-900 dark:text-white">{step.title}</h3>
                        <p className="mt-1.5 text-sm leading-6 text-slate-500 dark:text-slate-400">{step.text}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-ink-800">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Resumen</p>
                <h3 className="mt-2 font-display text-lg font-bold text-navy-900 dark:text-white">
                  {service.name}
                </h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Acceso</dt>
                    <dd className="font-semibold text-navy-900 dark:text-white">YUPPER</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Estado</dt>
                    <dd>
                      <Badge tone="success" dot>
                        Disponible
                      </Badge>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Aplicación</dt>
                    <dd className="font-semibold text-navy-900 dark:text-white">Android</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">App móvil</dt>
                    <dd className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                      Próximamente
                    </dd>
                  </div>
                </dl>
                <Link
                  to="/crear-cuenta"
                  className={buttonStyles({ variant: 'primary', size: 'md', fullWidth: true, className: 'mt-5' })}
                >
                  Crear cuenta <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link
                  to="/iniciar-sesion"
                  className={buttonStyles({ variant: 'outline', size: 'md', fullWidth: true, className: 'mt-2' })}
                >
                  Iniciar sesión
                </Link>
                <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-slate-400">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-500" aria-hidden />
                  El acceso a las funciones está protegido por rol y sesión.
                </p>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-ink-800">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">¿Necesitas ayuda?</p>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Consulta las preguntas frecuentes o envía un mensaje al equipo.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link to="/preguntas-frecuentes" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white">
                    Centro de ayuda <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                  <Link to="/contacto" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white">
                    Formulario de contacto <ExternalLink className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white py-16 dark:border-white/10 dark:bg-ink-800/40">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Sigue explorando"
              title="Otros servicios del ecosistema."
              action={
                <Link to="/servicios" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white">
                  <ArrowLeft className="size-4" aria-hidden /> Todos los servicios
                </Link>
              }
            />
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {related.map((item) => {
              const content = (
                <>
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--brand-yellow-ink))] dark:text-[rgb(var(--brand-yellow-rgb))]">
                    <ServiceIcon name={item.icon ?? item.slug} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-navy-900 dark:text-white">{item.name}</span>
                    <span className="mt-0.5 block truncate text-sm text-slate-500 dark:text-slate-400">
                      {item.shortDescription}
                    </span>
                  </span>
                  {item.status === 'ACTIVE' ? (
                    <ArrowRight className="size-4 text-slate-400" aria-hidden />
                  ) : (
                    <Badge tone={item.status === 'IN_DEVELOPMENT' ? 'warning' : 'neutral'}>
                      {item.status === 'IN_DEVELOPMENT' ? 'En desarrollo' : 'Próximamente'}
                    </Badge>
                  )}
                </>
              );
              const cardClass =
                'flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-ink-800';

              return (
                <Reveal key={item.id}>
                  {item.status === 'ACTIVE' ? (
                    <Link
                      to={`/servicios/${item.slug}`}
                      className={`${cardClass} transition hover:-translate-y-0.5 hover:border-[rgb(var(--brand-yellow-rgb))] hover:shadow-card`}
                    >
                      {content}
                    </Link>
                  ) : (
                    <div className={`${cardClass} cursor-not-allowed`} aria-disabled="true">
                      {content}
                    </div>
                  )}
                </Reveal>
              );
            })}
          </div>
          <p className="mt-8 text-center text-xs text-slate-400">
            Aplicación Android: {appStoreReady ? 'disponible en Google Play.' : 'próximamente disponible.'}
          </p>
        </div>
      </section>

      <section className="bg-mist py-14 dark:bg-ink-900">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-ink-800">
          <div className="flex items-center gap-3">
            <Sparkles className="size-5 text-coral-500" aria-hidden />
            <p className="text-sm font-semibold text-navy-900 dark:text-white">
              Todas las experiencias comparten una misma cuenta y plataforma.
            </p>
          </div>
          <Link to="/nosotros" className={buttonStyles({ variant: 'outline', size: 'sm' })}>
            Sobre YUPPER <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
