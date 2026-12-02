import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Check,
  CircleAlert,
  ClipboardList,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Store,
  Utensils,
} from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/public/SectionHeading';
import { buttonStyles } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';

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

export function HomePage() {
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

      <section className="border-y border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] py-16 sm:py-20">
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
              to="/crear-cuenta"
              className={buttonStyles({ variant: 'secondary', size: 'md', className: 'border-black bg-black text-white hover:bg-black/85' })}
            >
              Crear cuenta <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              to="/iniciar-sesion"
              className={buttonStyles({ variant: 'outline', size: 'md', className: 'border-black/30 text-black hover:bg-black/5' })}
            >
              Iniciar sesión
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
