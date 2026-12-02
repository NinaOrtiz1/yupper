import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CircleAlert,
  ClipboardList,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Store,
  Target,
  Telescope,
  Utensils,
  UserRound,
} from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { DownloadCard } from '@/components/public/DownloadCard';
import { NewsCard } from '@/components/public/NewsCard';
import { SectionHeading } from '@/components/public/SectionHeading';
import { ServiceCard } from '@/components/public/ServiceCard';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { siteConfig } from '@/config/site';
import { useContent, useNews, useServices } from '@/hooks/usePublicData';
import { fallbackContent } from '@/lib/fallbacks';

const waysToUseYupper = [
  {
    icon: Utensils,
    title: 'Pedir comida',
    text: 'Solicita alimentos que estén publicados en el catálogo de un comercio disponible.',
    note: 'Según la oferta de cada comercio',
  },
  {
    icon: ShoppingBasket,
    title: 'Hacer compras',
    text: 'Elige productos del catálogo y envía la solicitud al comercio desde tu cuenta.',
    note: 'Con productos disponibles',
  },
  {
    icon: PackageCheck,
    title: 'Solicitar un mandado',
    text: 'Los encargos independientes aún no tienen un flujo disponible en la plataforma.',
    note: 'Aún no disponible',
  },
];

const steps = [
  {
    title: 'Elige lo que necesitas',
    text: 'Consulta los comercios y productos que estén disponibles en tu cuenta.',
  },
  {
    title: 'Envía tu solicitud',
    text: 'Selecciona un producto o envía una solicitud general e indica la dirección.',
  },
  {
    title: 'Consulta el estado',
    text: 'Revisa las actualizaciones registradas por el comercio o el repartidor.',
  },
  {
    title: 'Recibe tu pedido',
    text: 'La entrega depende de la aceptación y del avance informado. No hay seguimiento en mapa.',
  },
];

const advantages = [
  {
    icon: Smartphone,
    title: 'Fácil de usar',
    text: 'Accede desde el navegador y gestiona tus solicitudes en un solo lugar.',
  },
  {
    icon: Store,
    title: 'Una experiencia centralizada',
    text: 'Explora comercios y sus productos desde la misma plataforma.',
  },
  {
    icon: Bell,
    title: 'Novedades de tu solicitud',
    text: 'Consulta el estado y las notificaciones que se registren en tu cuenta.',
  },
  {
    icon: ShieldCheck,
    title: 'Acceso protegido',
    text: 'Tu cuenta y las funciones disponibles se administran según tu rol.',
  },
];

const roleLinks = [
  {
    name: 'YUPPER Cliente',
    description: 'Consulta comercios, productos y solicitudes.',
    icon: UserRound,
    to: '/crear-cuenta?rol=CUSTOMER',
  },
  {
    name: 'YUPPER Repartidor',
    description: 'Accede a las herramientas disponibles para reparto.',
    icon: Smartphone,
    to: '/crear-cuenta?rol=DRIVER',
  },
  {
    name: 'YUPPER Socios',
    description: 'Registra tu comercio y administra tu catálogo.',
    icon: Store,
    to: '/crear-cuenta?rol=MERCHANT',
  },
];

export function HomePage() {
  const { services, isLoading: servicesLoading, isError: servicesError, refetch: refetchServices } = useServices();
  const { content } = useContent();
  const news = useNews({ pageSize: 3 });
  const about = content.about ?? fallbackContent.about;
  const mission = content.mission ?? fallbackContent.mission;
  const vision = content.vision ?? fallbackContent.vision;
  const whyItems = content.whyYupper?.items ?? fallbackContent.whyYupper?.items ?? [];
  const values = content.values?.items ?? fallbackContent.values?.items ?? [];
  const featuredServices = [...services]
    .sort((left, right) => {
      if (left.slug === 'delivery') return -1;
      if (right.slug === 'delivery') return 1;
      return left.sortOrder - right.sortOrder;
    })
    .slice(0, 3);

  return (
    <>
      <Seo
        title={`${siteConfig.name} — ${siteConfig.tagline}`}
        description={siteConfig.description}
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: siteConfig.name,
          url: siteConfig.url,
          description: siteConfig.description,
          inLanguage: 'es',
        }}
      />

      <section className="relative overflow-hidden bg-[rgb(var(--theme-page-rgb))] pb-16 pt-28 sm:pb-24 sm:pt-36">
        <div
          className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-[rgb(var(--brand-yellow-rgb)/0.12)] blur-3xl"
          aria-hidden
        />
        <div className="container-page relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--brand-yellow-rgb)/0.45)] bg-[rgb(var(--brand-yellow-rgb)/0.14)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[rgb(var(--brand-yellow-ink))]">
                <span className="size-2 rounded-full bg-[rgb(var(--brand-yellow-rgb))]" aria-hidden />
                Una sola plataforma
              </span>
            </Reveal>

            <Reveal delay={60}>
              <h1 className="mt-6 max-w-2xl font-display text-[2.5rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-[rgb(var(--theme-text-rgb))] sm:text-6xl lg:text-[4.25rem]">
                Tus pedidos y mandados, más fáciles con <span className="whitespace-nowrap">YUPPER.</span>
              </h1>
            </Reveal>

            <Reveal delay={120}>
              <p className="mt-6 max-w-xl text-base leading-7 text-[rgb(var(--theme-muted-rgb))] sm:text-lg sm:leading-8">
                Consulta comercios y productos publicados, y envía solicitudes con la dirección de entrega.
                Los mandados independientes aún no se pueden solicitar.
              </p>
            </Reveal>

            <Reveal delay={180}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/crear-cuenta" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                  Comenzar <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a
                  href="#como-funciona"
                  className={buttonStyles({ variant: 'outline', size: 'lg' })}
                >
                  Conocer cómo funciona
                </a>
              </div>
            </Reveal>

            <Reveal delay={240}>
              <p className="mt-6 flex items-start gap-2 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">
                <Check className="mt-1 size-4 shrink-0 text-[rgb(var(--brand-yellow-ink))]" aria-hidden />
                Las opciones disponibles dependen de los comercios y productos publicados.
              </p>
            </Reveal>
          </div>

          <Reveal delay={120} className="relative">
            <div className="relative mx-auto max-w-[540px]">
              <div className="absolute -inset-4 rounded-[2rem] bg-[rgb(var(--brand-yellow-rgb)/0.18)] sm:-inset-6" aria-hidden />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-2 shadow-card sm:rounded-[2rem]">
                <img
                  src="/assets/images/restaurant.png"
                  alt="Imagen ilustrativa de alimentos"
                  className="aspect-[4/3] w-full rounded-[1.3rem] object-cover sm:rounded-[1.5rem]"
                  fetchPriority="high"
                />
                <div className="absolute inset-x-2 bottom-2 rounded-b-[1.3rem] bg-gradient-to-t from-black/80 via-black/45 to-transparent px-5 pb-5 pt-16 sm:rounded-b-[1.5rem] sm:px-7 sm:pb-7">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[rgb(var(--brand-yellow-rgb))]">
                    En un solo lugar
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                    Comercios, productos y solicitudes
                  </p>
                </div>
              </div>
              <div className="absolute -bottom-5 -left-3 flex max-w-[calc(100%-1rem)] items-center gap-3 rounded-2xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-3.5 shadow-card sm:-left-6 sm:gap-4 sm:p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[rgb(var(--brand-yellow-rgb))] text-[rgb(var(--brand-black-rgb))]">
                  <MapPin className="size-5" aria-hidden />
                </span>
                <p className="text-sm font-semibold leading-5 text-[rgb(var(--theme-text-rgb))]">
                  Indica dónde quieres recibir tu pedido
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] py-5">
        <div className="container-page grid gap-2 sm:grid-cols-3">
          {roleLinks.map((role) => (
            <Link
              key={role.name}
              to={role.to}
              className="group flex items-center gap-3 rounded-2xl border border-transparent p-3 transition hover:border-[rgb(var(--theme-border-rgb))] hover:bg-[rgb(var(--theme-raised-rgb))]"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[rgb(var(--brand-yellow-rgb)/0.16)] text-[rgb(var(--brand-yellow-ink))]">
                <role.icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[rgb(var(--theme-text-rgb))]">{role.name}</span>
                <span className="mt-0.5 block text-xs leading-5 text-[rgb(var(--theme-muted-rgb))]">
                  {role.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="que-es-yupper" className="section-pad scroll-mt-24 bg-[rgb(var(--theme-page-rgb))]">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-2 shadow-card">
              <img
                src="/assets/images/illustration-2.png"
                alt="Ilustración de la experiencia digital YUPPER"
                className="aspect-[4/3] w-full rounded-[1.25rem] object-cover"
                loading="lazy"
              />
            </div>
          </Reveal>
          <Reveal delay={80}>
            <SectionHeading
              eyebrow="¿Qué es YUPPER?"
              title={about?.title ?? 'Un ecosistema digital que conecta personas, conductores y comercios.'}
              description={about?.intro}
            />
            <div className="mt-6 space-y-3">
              {[
                'Clientes, repartidores y comercios acceden a herramientas acordes con su rol.',
                'YUPPER Web está disponible desde el navegador; consulta el estado de las aplicaciones en Descargar.',
                'DELIVERY es el servicio operativo; los demás módulos se presentan como próximos o en desarrollo.',
              ].map((text) => (
                <p key={text} className="flex items-start gap-2.5 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">
                  <Check className="mt-0.5 size-4 shrink-0 text-[rgb(var(--brand-yellow-ink))]" aria-hidden />
                  {text}
                </p>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/nosotros" className={buttonStyles({ variant: 'primary', size: 'md' })}>
                Conocer Nosotros <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link to="/servicios" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                Ver servicios
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="que-puedes-hacer" className="scroll-mt-24 border-y border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] py-16 sm:py-20">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Qué puedes hacer"
              title="Distintas necesidades, una misma experiencia."
              description="Las solicitudes actuales se gestionan desde los comercios y productos disponibles en YUPPER."
            />
          </Reveal>

          <div className="mt-10 grid divide-y divide-[rgb(var(--theme-border-rgb))] border-y border-[rgb(var(--theme-border-rgb))] md:grid-cols-3 md:divide-x md:divide-y-0">
            {waysToUseYupper.map((item, index) => (
              <Reveal key={item.title} delay={index * 50}>
                <article className="flex h-full gap-4 py-6 md:px-6 md:first:pl-0 md:last:pr-0">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[rgb(var(--brand-yellow-rgb)/0.16)] text-[rgb(var(--brand-yellow-ink))]">
                    <item.icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[rgb(var(--theme-text-rgb))]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">{item.text}</p>
                    <p className="mt-3 text-xs font-bold text-[rgb(var(--brand-yellow-ink))]">{item.note}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="mt-5 flex items-start gap-2 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-[rgb(var(--brand-yellow-ink))]" aria-hidden />
            No hay un proceso independiente para mandados ni una opción para iniciar ese tipo de encargo.
          </p>
        </div>
      </section>

      <section id="servicios" className="section-pad scroll-mt-24 bg-[rgb(var(--theme-page-rgb))]">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Servicios"
              title="DELIVERY disponible; más experiencias por venir."
              description="Consulta el estado de cada servicio. Solo las opciones disponibles permiten continuar a un flujo operativo."
              action={
                <Link to="/servicios" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                  Ver catálogo completo <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-9 grid gap-6 lg:grid-cols-3">
            {servicesLoading ? (
              Array.from({ length: 3 }).map((_, index) => <SkeletonCard key={index} />)
            ) : servicesError ? (
              <div className="lg:col-span-3">
                <ErrorState
                  title="No pudimos cargar los servicios"
                  description="La información institucional y las demás secciones siguen disponibles."
                  onRetry={() => { void refetchServices(); }}
                />
              </div>
            ) : services.length > 0 ? (
              featuredServices.map((service, index) => (
                <Reveal key={service.id} delay={index * 55}>
                  <ServiceCard service={service} />
                </Reveal>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-[rgb(var(--theme-border-rgb))] p-8 text-center lg:col-span-3">
                <p className="font-semibold text-[rgb(var(--theme-text-rgb))]">Catálogo de servicios</p>
                <p className="mt-2 text-sm text-[rgb(var(--theme-muted-rgb))]">
                  Consulta la página de servicios para ver la información publicada y su estado.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="section-pad scroll-mt-24 bg-[rgb(var(--theme-page-rgb))]">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Cómo funciona"
              title="De tu solicitud a la entrega."
              description="Estos pasos describen el flujo actual de solicitudes a comercios y las actualizaciones disponibles."
            />
          </Reveal>

          <ol className="mt-10 grid gap-7 border-t border-[rgb(var(--theme-border-rgb))] pt-7 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[rgb(var(--brand-yellow-rgb))] font-display text-sm font-extrabold text-[rgb(var(--brand-black-rgb))]">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-[rgb(var(--theme-text-rgb))]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-7 flex items-start gap-2 border-l-2 border-[rgb(var(--brand-yellow-rgb))] pl-4 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">
            <ClipboardList className="mt-0.5 size-4 shrink-0 text-[rgb(var(--brand-yellow-ink))]" aria-hidden />
            El estado refleja las actualizaciones registradas en la solicitud; no representa seguimiento en tiempo real.
          </p>
        </div>
      </section>

      <section id="beneficios" className="scroll-mt-24 border-y border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] py-16 sm:py-20">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Ventajas"
              title="Todo lo esencial, con claridad."
              description="Una experiencia sencilla que muestra qué está disponible y cómo avanza cada solicitud."
            />
          </Reveal>

          <div className="mt-9 grid gap-x-10 sm:grid-cols-2">
            {advantages.map((item, index) => (
              <Reveal key={item.title} delay={index * 35}>
                <article className="flex gap-4 border-b border-[rgb(var(--theme-border-rgb))] py-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[rgb(var(--brand-yellow-rgb)/0.16)] text-[rgb(var(--brand-yellow-ink))]">
                    <item.icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-[rgb(var(--theme-text-rgb))]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">{item.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="mision-vision" className="section-pad scroll-mt-24 bg-[rgb(var(--theme-page-rgb))]">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Nuestra esencia"
              title="Misión, visión y valores."
              description="Los textos propuestos se identifican y quedan sujetos a aprobación institucional."
            />
          </Reveal>
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {[
              { item: mission, icon: Target },
              { item: vision, icon: Telescope },
            ].map(({ item, icon: Icon }, index) => (
              <Reveal key={item?.title ?? index} delay={index * 60}>
                <article className="h-full rounded-3xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-6 shadow-soft sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid size-12 place-items-center rounded-2xl bg-[rgb(var(--brand-yellow-rgb)/0.16)] text-[rgb(var(--brand-yellow-ink))]">
                      <Icon className="size-6" aria-hidden />
                    </span>
                    {item?.pendingApproval && <Badge tone="warning">Propuesta por aprobar</Badge>}
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-[rgb(var(--theme-text-rgb))]">
                    {item?.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[rgb(var(--theme-muted-rgb))]">{item?.text}</p>
                  {item?.note && (
                    <p className="mt-5 border-t border-[rgb(var(--theme-border-rgb))] pt-3 text-xs text-[rgb(var(--theme-muted-rgb))]">
                      {item.note}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
          {values.length > 0 && (
            <Reveal delay={140}>
              <div className="mt-5 rounded-3xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-6 shadow-soft sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-[rgb(var(--theme-text-rgb))]">
                    {content.values?.title ?? fallbackContent.values?.title ?? 'Valores'}
                  </h3>
                  {(content.values?.pendingApproval ?? fallbackContent.values?.pendingApproval) && (
                    <Badge tone="warning">Propuesta por aprobar</Badge>
                  )}
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {values.map((value) => (
                    <div key={value.title} className="rounded-2xl bg-[rgb(var(--theme-raised-rgb))] p-4">
                      <p className="text-sm font-bold text-[rgb(var(--theme-text-rgb))]">{value.title}</p>
                      <p className="mt-1.5 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">{value.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <section className="section-pad border-y border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))]">
        <div className="container-page grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="¿Por qué YUPPER?"
              title={content.whyYupper?.title ?? fallbackContent.whyYupper?.title ?? 'Una experiencia pensada para conectarse.'}
              description="Una plataforma que reúne a clientes, repartidores y comercios con información y herramientas adaptadas a sus roles."
            />
            <ul className="mt-6 space-y-3">
              {whyItems.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">
                  <Check className="mt-0.5 size-4 shrink-0 text-[rgb(var(--brand-yellow-ink))]" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/servicios" className={buttonStyles({ variant: 'outline', size: 'md', className: 'mt-7' })}>
              Explorar servicios <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Reveal>
          <Reveal delay={80}>
            <div className="h-full rounded-3xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[rgb(var(--brand-yellow-ink))]">
                YUPPER integrado
              </p>
              <h3 className="mt-3 font-display text-xl font-bold text-[rgb(var(--theme-text-rgb))]">
                Una plataforma para clientes, repartidores y comercios.
              </h3>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  'Cuenta y acceso unificados',
                  'Paneles específicos por rol',
                  'Solicitudes y estados visibles',
                  'Contenido administrado',
                ].map((item) => (
                  <p key={item} className="rounded-xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-4 text-sm text-[rgb(var(--theme-muted-rgb))]">
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="novedades" className="section-pad scroll-mt-24 bg-[rgb(var(--theme-page-rgb))]">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Novedades"
              title="Lo último del ecosistema YUPPER."
              description="Anuncios y actualizaciones publicados por el equipo de YUPPER."
              action={
                <Link to="/novedades" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                  Ver todas <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-8">
            {news.isLoading ? (
              <div className="grid gap-5 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => <SkeletonCard key={index} />)}
              </div>
            ) : news.isError ? (
              <ErrorState
                title="No pudimos cargar las novedades"
                description="Puedes reintentar o consultarlas más tarde."
                onRetry={() => { void news.refetch(); }}
              />
            ) : news.data?.posts.length ? (
              <div className="grid gap-5 md:grid-cols-3">
                {news.data.posts.map((post, index) => (
                  <Reveal key={post.id} delay={index * 45}>
                    <NewsCard post={post} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[rgb(var(--theme-border-rgb))] p-8 text-center">
                <CalendarDays className="mx-auto size-7 text-[rgb(var(--theme-muted-rgb))]" aria-hidden />
                <p className="mt-3 text-sm font-semibold text-[rgb(var(--theme-text-rgb))]">
                  Aún no hay publicaciones
                </p>
                <p className="mt-1 text-sm text-[rgb(var(--theme-muted-rgb))]">
                  Las novedades aparecerán cuando el equipo publique una actualización.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="descargar" className="hero-shell scroll-mt-24 relative overflow-hidden py-14 sm:py-20">
        <div className="container-page relative">
          <Reveal>
            <div className="mb-7">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[rgb(var(--brand-yellow-rgb))]">
                Aplicaciones
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                YUPPER para clientes y socios.
              </h2>
            </div>
            <DownloadCard />
          </Reveal>
        </div>
      </section>

      <section className="bg-[rgb(var(--brand-yellow-rgb))] py-14 sm:py-16">
        <div className="container-page flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[rgb(var(--brand-black-rgb))] sm:text-3xl">
              Empieza con lo que está disponible.
            </h2>
            <p className="mt-2 text-sm leading-6 text-black/75 sm:text-base">
              Crea tu cuenta para consultar comercios y enviar una solicitud.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/crear-cuenta?rol=CUSTOMER"
              className={buttonStyles({ variant: 'secondary', size: 'md', className: 'border-black bg-black text-white hover:bg-black/85' })}
            >
              Cliente <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              to="/crear-cuenta?rol=MERCHANT"
              className={buttonStyles({ variant: 'outline', size: 'md', className: 'border-black/30 text-black hover:bg-black/5' })}
            >
              Soy socio
            </Link>
            <Link
              to="/nosotros"
              className={buttonStyles({ variant: 'outline', size: 'md', className: 'border-black/30 text-black hover:bg-black/5' })}
            >
              Sobre YUPPER
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
