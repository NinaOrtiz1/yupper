import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Car,
  Check,
  ChevronRight,
  Download,
  Handshake,
  HeartHandshake,
  Lightbulb,
  MonitorSmartphone,
  Play,
  Quote,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Target,
  Telescope,
  UserRound,
  X,
} from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { Logo } from '@/components/Logo';
import { ServiceIcon } from '@/components/ServiceIcon';
import { SectionHeading } from '@/components/public/SectionHeading';
import { ServiceCard } from '@/components/public/ServiceCard';
import { NewsCard } from '@/components/public/NewsCard';
import { DownloadCard } from '@/components/public/DownloadCard';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { useContent, useNews, useServices } from '@/hooks/usePublicData';
import { benefits, fallbackContent } from '@/lib/fallbacks';
import { siteConfig } from '@/config/site';

const roles = [
  {
    name: 'Customer',
    description: 'Descubre comercios, productos y servicios desde una sola cuenta.',
    icon: UserRound,
    to: '/servicios/customer',
    color: 'text-cyan-600 bg-cyan-500/10',
  },
  {
    name: 'Driver',
    description: 'Gestiona tu disponibilidad, servicios asignados e historial.',
    icon: Car,
    to: '/servicios/driver',
    color: 'text-coral-600 bg-coral-500/10',
  },
  {
    name: 'Merchant',
    description: 'Administra tu negocio, catálogo y solicitudes en la plataforma.',
    icon: Store,
    to: '/servicios/merchant',
    color: 'text-gold-600 bg-gold-500/15',
  },
];

const valueIcons = [HeartHandshake, Lightbulb, ShieldCheck, Handshake];

export function HomePage() {
  const { services, isLoading: servicesLoading } = useServices();
  const { content } = useContent();
  const news = useNews({ pageSize: 3 });
  const whyItems = content.whyYupper?.items?.length
    ? content.whyYupper.items
    : fallbackContent.whyYupper?.items ?? [];
  const values = content.values?.items ?? [];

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

      <section className="hero-shell noise relative overflow-hidden pb-20 pt-32 text-white sm:pb-28 sm:pt-40">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <div
          className="pointer-events-none absolute -right-32 top-10 size-[520px] rounded-full bg-coral-500/15 blur-[110px]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-24 bottom-0 size-[420px] rounded-full bg-cyan-500/10 blur-[100px]"
          aria-hidden
        />

        <div className="container-page relative grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-200 backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-cyan-300 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-cyan-300" />
                </span>
                Ecosistema digital YUPPER
              </span>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mt-6 font-display text-[2.6rem] font-bold leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.15rem]">
                Todo lo que necesitas,
                <span className="mt-1 block text-coral-400">
                  en un solo lugar.
                </span>
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                YUPPER conecta clientes, conductores y comercios en una experiencia digital integrada.
                Descubre los servicios, conoce la plataforma y accede a YUPPER Web desde cualquier
                dispositivo.
              </p>
            </Reveal>

            <Reveal delay={220}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/app" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                  Usar YUPPER Web <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a
                  href="#servicios"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-6 text-sm font-bold text-white backdrop-blur transition hover:bg-white/[0.12]"
                >
                  Explorar servicios
                </a>
                <a
                  href="#que-es-yupper"
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-cyan-200 transition hover:text-white"
                >
                  Conocer YUPPER <ChevronRight className="size-4" aria-hidden />
                </a>
                <a
                  href="#descargar"
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-slate-300 transition hover:text-white"
                >
                  Descargar app <Download className="size-4" aria-hidden />
                </a>
              </div>
            </Reveal>

            <Reveal delay={280}>
              <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-6 text-xs text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <Check className="size-4 text-emerald-400" aria-hidden /> Una sola cuenta
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check className="size-4 text-emerald-400" aria-hidden /> Paneles por rol
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="size-4 text-cyan-300" aria-hidden /> Sesiones protegidas
                </span>
              </div>
            </Reveal>
          </div>

          <Reveal delay={200} className="relative">
            <div className="relative mx-auto w-full max-w-[440px]">
              <div
                className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-cyan-400/20 via-transparent to-coral-500/25 blur-2xl"
                aria-hidden
              />
              <div className="relative overflow-hidden rounded-[2.2rem] border border-white/15 bg-white/5 p-2 shadow-2xl backdrop-blur">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.7rem] bg-navy-950">
                  <img
                    src="/assets/images/rideshare.png"
                    alt="Representación visual del ecosistema de servicios YUPPER"
                    className="absolute inset-0 size-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/35 to-transparent" />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
                      <Sparkles className="size-3.5 text-gold-400" aria-hidden /> YUPPER
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300 backdrop-blur">
                      <span className="size-1.5 rounded-full bg-emerald-400" /> Web disponible
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                      Una identidad · Tres experiencias
                    </p>
                    <p className="mt-2 font-display text-2xl font-bold leading-tight text-white">
                      Conectamos personas, servicios y negocios.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {['Customer', 'Driver', 'Merchant'].map((role) => (
                        <span
                          key={role}
                          className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white/85"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-3 shadow-lg backdrop-blur-xl">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-xl bg-cyan-500/20 text-cyan-300">
                    <MonitorSmartphone className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Acceso</p>
                    <p className="text-xs font-bold text-white">Desde cualquier dispositivo</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-3.5 shadow-lg backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/brand/icon.png"
                    alt=""
                    className="size-10 rounded-xl"
                    width={40}
                    height={40}
                  />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">App Android</p>
                    <p className="text-xs font-bold text-white">Próximamente disponible</p>
                  </div>
                  <Play className="size-4 text-gold-400" aria-hidden />
                </div>
              </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-6 dark:border-white/10 dark:bg-ink-900">
        <div className="container-page grid grid-cols-1 gap-3 sm:grid-cols-3">
          {roles.map((role) => (
            <Link
              key={role.name}
              to={role.to}
              className="group flex min-w-0 items-center gap-3 rounded-2xl border border-transparent p-3 transition hover:border-slate-200 hover:bg-slate-50 dark:hover:border-white/10 dark:hover:bg-white/[0.03]"
            >
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${role.color}`}>
                <role.icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-sm font-bold text-navy-900 dark:text-white">
                  YUPPER {role.name}
                  <ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" aria-hidden />
                </span>
                <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                  {role.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="que-es-yupper" className="section-pad scroll-mt-24 bg-mist dark:bg-ink-900">
        <div className="container-page grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative mx-auto max-w-lg">
              <div
                className="absolute -left-6 -top-6 size-40 rounded-full bg-cyan-400/15 blur-2xl"
                aria-hidden
              />
              <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-2 shadow-card dark:border-white/10 dark:bg-ink-800">
                <img
                  src="/assets/images/illustration-2.png"
                  alt="Ilustración de la experiencia digital YUPPER"
                  className="aspect-[4/3] w-full rounded-[1.6rem] object-cover"
                  loading="lazy"
                />
              </div>
              <div className="relative -mt-12 ml-auto mr-4 w-[88%] rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-white/10 dark:bg-ink-800">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Un ecosistema conectado
                </p>
                <div className="mt-3 space-y-2.5">
                  {[
                    { icon: UserRound, label: 'Clientes', text: 'Descubren y solicitan' },
                    { icon: Car, label: 'Conductores', text: 'Gestionan servicios' },
                    { icon: Store, label: 'Comercios', text: 'Publican y administran' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2.5">
                      <span className="grid size-8 place-items-center rounded-lg bg-navy-50 text-navy-700 dark:bg-white/5 dark:text-cyan-300">
                        <item.icon className="size-4" aria-hidden />
                      </span>
                      <span className="text-xs font-bold text-navy-900 dark:text-white">{item.label}</span>
                      <span className="ml-auto text-[11px] text-slate-400">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div
                className="absolute -bottom-6 left-0 size-28 rounded-full border border-dashed border-coral-300/50"
                aria-hidden
              />
            </div>
          </Reveal>

          <div className="order-1 lg:order-2">
            <Reveal>
              <SectionHeading
                eyebrow="¿Qué es YUPPER?"
                title="Mucho más que una app: un ecosistema digital."
                description="YUPPER reúne servicios, herramientas y experiencias en una sola plataforma. La aplicación móvil y YUPPER Web comparten identidad, cuenta y objetivo: simplificar la conexión entre quienes necesitan un servicio y quienes lo ofrecen."
              />
            </Reveal>

            <Reveal delay={100}>
              <div className="mt-8 space-y-4">
                {[
                  {
                    title: 'Una identidad, varias experiencias',
                    text: 'Customer, Driver y Merchant comparten el mismo ecosistema con paneles adaptados a cada rol.',
                  },
                  {
                    title: 'Plataforma web y app móvil',
                    text: 'Accede desde el navegador hoy y desde la aplicación Android cuando esté disponible.',
                  },
                  {
                    title: 'Administración centralizada',
                    text: 'Contenido, comercios, servicios y solicitudes gestionados desde un panel administrativo.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex gap-3 rounded-xl border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-ink-800"
                  >
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <Check className="size-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-navy-900 dark:text-white">{item.title}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={160}>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/nosotros" className={buttonStyles({ variant: 'secondary', size: 'md' })}>
                  Conocer más <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link to="/servicios" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                  Ver servicios
                </Link>
              </div>
              <p className="mt-4 text-xs text-slate-400">
                La información institucional puede actualizarse desde el panel administrativo.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="servicios" className="section-pad scroll-mt-24 border-y border-slate-200 bg-white dark:border-white/10 dark:bg-ink-800/40">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Servicios"
              title="Tres experiencias, un mismo ecosistema."
              description="Cada servicio de YUPPER responde a un rol específico y comparte la misma base de confianza, cuenta y administración."
              action={
                <Link to="/servicios" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                  Ver todos los servicios <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {servicesLoading
              ? Array.from({ length: 3 }).map((_, index) => <SkeletonCard key={index} />)
              : services.map((service, index) => (
                  <Reveal key={service.id} delay={index * 80}>
                    <ServiceCard service={service} index={index} />
                  </Reveal>
                ))}
          </div>
        </div>
      </section>

      <section id="beneficios" className="section-pad scroll-mt-24 bg-mist dark:bg-ink-900">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Beneficios"
              title="Diseñado para simplificar, preparado para crecer."
              description="Una experiencia completa que combina claridad, seguridad y una arquitectura pensada para incorporar nuevas capacidades."
            />
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Reveal className="sm:col-span-2 lg:col-span-1 lg:row-span-2">
              <div className="relative flex h-full min-h-[280px] flex-col justify-between overflow-hidden rounded-3xl bg-navy-900 p-7 text-white shadow-card">
                <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
                <div
                  className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-coral-500/20 blur-3xl"
                  aria-hidden
                />
                <div className="relative">
                  <span className="grid size-14 place-items-center rounded-2xl border border-white/15 bg-white/10 text-cyan-300 backdrop-blur">
                    <ServiceIcon name={benefits[0].icon} className="size-7" />
                  </span>
                  <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-300">
                    Principio de producto
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold">{benefits[0].title}</h3>
                  <p className="mt-3 max-w-xs text-sm leading-6 text-slate-300">{benefits[0].description}</p>
                </div>
                <div className="relative mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                  <div className="flex -space-x-2">
                    {[UserRound, Car, Store].map((Icon, index) => (
                      <span
                        key={index}
                        className="grid size-9 place-items-center rounded-full border-2 border-navy-900 bg-white/10 text-white"
                      >
                        <Icon className="size-4" aria-hidden />
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-slate-400">Clientes · Conductores · Comercios</span>
                </div>
              </div>
            </Reveal>

            {benefits.slice(1).map((benefit, index) => (
              <Reveal key={benefit.key} delay={(index + 1) * 60}>
                <div className="group h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-coral-200 hover:shadow-card dark:border-white/10 dark:bg-ink-800 dark:hover:border-coral-500/30">
                  <span className="grid size-11 place-items-center rounded-xl bg-navy-50 text-navy-700 transition group-hover:bg-coral-50 group-hover:text-coral-600 dark:bg-white/5 dark:text-cyan-300 dark:group-hover:bg-coral-500/10">
                    <ServiceIcon name={benefit.icon} className="size-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-navy-900 dark:text-white">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {benefit.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="hero-shell relative overflow-hidden py-20 sm:py-24">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="container-page relative grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-cyan-300">
                <Quote className="size-4" aria-hidden /> Nuestra esencia
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                Una visión que conecta personas y servicios.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">
                La misión, la visión y los valores que guían el ecosistema YUPPER. Los textos marcados
                como propuestos se encuentran pendientes de aprobación oficial.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/nosotros" className={buttonStyles({ variant: 'primary', size: 'md' })}>
                  Conocer nuestra visión <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link to="/contacto" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                  Contacto
                </Link>
              </div>
              <p className="mt-5 text-[11px] leading-5 text-slate-500">
                Ninguna cifra, certificación ni alianza se publica sin confirmación oficial.
              </p>
            </div>
          </Reveal>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {[content.mission, content.vision].map((item, index) => {
                const Icon = index === 0 ? Target : Telescope;
                const pending = item?.pendingApproval;
                return (
                  <Reveal key={item?.title ?? index} delay={index * 80}>
                    <div className="glass-card h-full">
                      <div className="flex items-center justify-between gap-2">
                        <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-cyan-300">
                          <Icon className="size-5" aria-hidden />
                        </span>
                        {pending && <Badge tone="warning">Propuesto</Badge>}
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-white">{item?.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{item?.text}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={120}>
              <div className="glass-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-white">
                    {content.values?.title ?? 'Valores'}
                  </h3>
                  {content.values?.pendingApproval && <Badge tone="warning">Propuesto</Badge>}
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {values.map((value, index) => {
                    const Icon = valueIcons[index % valueIcons.length];
                    return (
                      <div key={value.title} className="rounded-xl border border-white/10 bg-white/5 p-4">
                        <Icon className="size-4 text-gold-400" aria-hidden />
                        <p className="mt-2 text-sm font-bold text-white">{value.title}</p>
                        <p className="mt-1 text-xs leading-5 text-slate-400">{value.text}</p>
                      </div>
                    );
                  })}
                </div>
                {content.values?.note && (
                  <p className="mt-4 border-t border-white/10 pt-3 text-[11px] text-slate-500">
                    {content.values.note}
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white dark:bg-ink-900">
        <div className="container-page grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="¿Por qué YUPPER?"
              title="Una plataforma que une lo que antes estaba separado."
              description="La propuesta de YUPPER es integrar la experiencia de clientes, conductores y comercios en un mismo entorno, con reglas claras y control desde la plataforma."
            />
            <ul className="mt-7 space-y-3">
              {whyItems.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/servicios" className={buttonStyles({ variant: 'secondary', size: 'md' })}>
                Explorar servicios <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link to="/preguntas-frecuentes" className={buttonStyles({ variant: 'ghost', size: 'md' })}>
                Preguntas frecuentes
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-mist shadow-soft dark:border-white/10 dark:bg-ink-800">
              <div className="border-b border-slate-200 p-6 dark:border-white/10">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Logo size="sm" variant="onLight" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    <span className="size-1.5 rounded-full bg-emerald-500" /> Ecosistema integrado
                  </span>
                </div>
                <p className="mt-4 text-sm font-semibold text-navy-900 dark:text-white">
                  Una sola plataforma para tres tipos de usuario
                </p>
              </div>
              <div className="grid gap-px bg-slate-200 dark:bg-white/10 sm:grid-cols-2">
                <div className="bg-white p-6 dark:bg-ink-800">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    Con integración
                  </p>
                  <ul className="mt-4 space-y-3">
                    {[
                      'Cuenta y acceso unificados',
                      'Paneles específicos por rol',
                      'Solicitudes y estados visibles',
                      'Contenido administrado',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs font-semibold text-navy-900 dark:text-white">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" aria-hidden /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white p-6 dark:bg-ink-800">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    Sin integración
                  </p>
                  <ul className="mt-4 space-y-3">
                    {[
                      'Herramientas desconectadas',
                      'Accesos y cuentas separadas',
                      'Seguimiento manual',
                      'Información dispersa',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <X className="mt-0.5 size-3.5 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="p-4">
                <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-[10px] leading-4 text-amber-700 dark:text-amber-300">
                  Comparación conceptual de experiencia. No se basa en competidores, métricas ni
                  resultados verificados.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="novedades" className="section-pad scroll-mt-24 border-y border-slate-200 bg-mist dark:border-white/10 dark:bg-ink-800/30">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Novedades"
              title="Lo último del ecosistema YUPPER."
              description="Anuncios, actualizaciones y avances de la plataforma, publicados desde el panel administrativo."
              action={
                <Link to="/novedades" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                  Ver todas <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-10">
            {news.isLoading ? (
              <div className="grid gap-5 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <SkeletonCard key={index} />
                ))}
              </div>
            ) : news.isError ? (
              <ErrorState
                title="No pudimos cargar las novedades"
                description="El sitio sigue disponible. Puedes reintentar o consultar más tarde."
                onRetry={() => news.refetch()}
              />
            ) : news.data && news.data.posts.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-3">
                {news.data.posts.map((post, index) => (
                  <Reveal key={post.id} delay={index * 70}>
                    <NewsCard post={post} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center dark:border-white/10 dark:bg-white/[0.02]">
                <CalendarDays className="mx-auto size-8 text-slate-400" aria-hidden />
                <p className="mt-3 text-sm font-semibold text-navy-900 dark:text-white">
                  Aún no hay publicaciones
                </p>
                <p className="mt-1 text-sm text-slate-500">Las novedades aparecerán aquí cuando se publiquen.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="descargar" className="hero-shell scroll-mt-24 relative overflow-hidden py-16 sm:py-20">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
        <div className="container-page relative">
          <Reveal>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-cyan-300">
                  Descarga
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                  YUPPER también en tu teléfono.
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-5 text-slate-400">
                La aplicación Android está en preparación. YUPPER Web ya está disponible desde el navegador.
              </p>
            </div>
            <DownloadCard />
          </Reveal>
        </div>
      </section>

      <section className="bg-mist py-16 sm:py-20 dark:bg-ink-900">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-coral-500 via-coral-600 to-navy-900 p-8 text-white shadow-card sm:p-12">
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
              <div
                className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-gold-400/20 blur-3xl"
                aria-hidden
              />
              <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/70">
                    Empieza ahora
                  </p>
                  <h2 className="mt-3 max-w-xl font-display text-3xl font-bold leading-tight sm:text-4xl">
                    Tu lugar en el ecosistema YUPPER comienza hoy.
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-white/80">
                    Crea tu cuenta como cliente, conductor o comercio. Los comercios se activan tras la
                    revisión del equipo administrativo.
                  </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                  <Link
                    to="/crear-cuenta"
                    className={buttonStyles({
                      variant: 'secondary',
                      size: 'lg',
                      className: '!bg-white !text-navy-900 hover:!bg-white/90',
                    })}
                  >
                    Crear cuenta <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <Link
                    to="/iniciar-sesion"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
                  >
                    Iniciar sesión
                  </Link>
                  <Link
                    to="/contacto"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white/80 transition hover:text-white"
                  >
                    Hablar con el equipo <Smartphone className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
              <p className="relative mt-8 border-t border-white/20 pt-4 text-[11px] text-white/60">
                Publicado por YUPPER · Plataforma en desarrollo · Contenido susceptible de actualización.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
