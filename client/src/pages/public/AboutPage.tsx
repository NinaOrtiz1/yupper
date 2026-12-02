import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Info,
  Layers,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
  Telescope,
  Users,
} from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/public/PageHero';
import { SectionHeading } from '@/components/public/SectionHeading';
import { CtaBand } from '@/components/public/CtaBand';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { useContent } from '@/hooks/usePublicData';

const principles = [
  {
    icon: Compass,
    title: 'Claridad',
    text: 'Flujos directos, información comprensible y acciones visibles en cada pantalla.',
  },
  {
    icon: ShieldCheck,
    title: 'Seguridad',
    text: 'Contraseñas cifradas, sesiones protegidas y permisos comprobados en el servidor.',
  },
  {
    icon: Layers,
    title: 'Evolución',
    text: 'Una base modular preparada para incorporar nuevas capacidades sin romper la experiencia.',
  },
];

const roleDescriptions = [
  {
    icon: Users,
    title: 'Clientes',
    text: 'Acceden a los servicios y gestionan sus solicitudes desde una cuenta personal.',
  },
  {
    icon: Sparkles,
    title: 'Repartidores',
    text: 'Disponen de herramientas para gestionar disponibilidad, solicitudes e historial.',
  },
  {
    icon: HeartHandshake,
    title: 'Comercios',
    text: 'Administran su perfil, catálogo y solicitudes tras la aprobación correspondiente.',
  },
];

export function AboutPage() {
  const { content } = useContent();
  const about = content.about;
  const mission = content.mission;
  const vision = content.vision;
  const values = content.values;

  return (
    <>
      <Seo
        title="Nosotros — YUPPER"
        description="Conoce la identidad, misión, visión y valores que orientan el ecosistema digital YUPPER."
        path="/nosotros"
      />
      <PageHero
        eyebrow="Nosotros"
        title="Una identidad digital construida para conectar."
        description="YUPPER integra servicios, personas y negocios en una misma experiencia. Esta sección reúne la información institucional disponible y marca claramente el contenido que aún requiere aprobación."
        breadcrumbs={[{ label: 'Nosotros' }]}
      >
        <Link to="/servicios" className={buttonStyles({ variant: 'primary', size: 'md' })}>
          Conocer los servicios <ArrowRight className="size-4" aria-hidden />
        </Link>
      </PageHero>

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative">
              <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-2 shadow-card dark:border-white/10 dark:bg-ink-800">
                <img
                  src="/assets/images/illustration-1.png"
                  alt="Ilustración institucional de YUPPER"
                  className="aspect-[4/3] w-full rounded-[1.6rem] object-cover"
                  loading="lazy"
                />
              </div>
              <div className="relative -mt-10 mr-6 ml-auto w-[86%] rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-white/10 dark:bg-ink-800">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  <Info className="size-3.5 text-cyan-500" aria-hidden />
                  Nuestra propuesta
                </div>
                <p className="mt-2 text-sm font-semibold leading-6 text-navy-900 dark:text-white">
                  Un ecosistema digital que conecta personas, conductores y comercios.
                </p>
                {about?.note && <p className="mt-2 text-[11px] text-slate-400">{about.note}</p>}
              </div>
              <div
                className="pointer-events-none absolute -left-5 -top-5 size-28 rounded-full border border-dashed border-coral-300/60"
                aria-hidden
              />
            </div>
          </Reveal>

          <Reveal delay={100}>
            <SectionHeading
              eyebrow="Quiénes somos"
              title={about?.title ?? 'Un ecosistema digital que conecta personas, conductores y comercios.'}
              description={about?.intro}
            />
            <div className="mt-6 space-y-3">
              {[
                'La aplicación móvil y YUPPER Web comparten identidad y cuenta.',
                'Cada rol accede únicamente a las herramientas que necesita.',
                'La administración de contenido y comercios está centralizada.',
              ].map((item) => (
                <p key={item} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden />
                  {item}
                </p>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-amber-200/70 bg-amber-50/60 p-4 text-xs leading-6 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-300">
              <strong className="font-bold">Información institucional en revisión.</strong> La historia
              corporativa, el equipo, la ubicación y los datos legales se publicarán únicamente cuando sean
              confirmados oficialmente. No se inventan cifras, alianzas ni certificaciones.
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-pad border-y border-slate-200 bg-white dark:border-white/10 dark:bg-ink-800/40">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Propósito"
              title="Misión, visión y valores."
              description="Los siguientes textos orientan la propuesta de producto. Los elementos marcados como propuestos están pendientes de aprobación oficial."
              align="center"
            />
          </Reveal>

          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {[
              { item: mission, icon: Target, tone: 'from-cyan-500/15 to-cyan-500/5 text-cyan-600 dark:text-cyan-300' },
              { item: vision, icon: Telescope, tone: 'from-coral-500/15 to-coral-500/5 text-coral-600 dark:text-coral-300' },
            ].map(({ item, icon: Icon, tone }, index) => (
              <Reveal key={item?.title ?? index} delay={index * 80}>
                <article className="h-full rounded-3xl border border-slate-200 bg-white p-7 shadow-soft dark:border-white/10 dark:bg-ink-800">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`grid size-12 place-items-center rounded-2xl bg-gradient-to-br ${tone}`}>
                      <Icon className="size-6" aria-hidden />
                    </span>
                    {item?.pendingApproval && <Badge tone="warning">Contenido propuesto</Badge>}
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-navy-900 dark:text-white">
                    {item?.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{item?.text}</p>
                  {item?.note && (
                    <p className="mt-5 border-t border-slate-100 pt-3 text-[11px] text-slate-400 dark:border-white/5">
                      {item.note}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-soft dark:border-white/10 dark:bg-ink-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-gold-500/15 text-gold-600 dark:text-gold-400">
                    <Lightbulb className="size-5" aria-hidden />
                  </span>
                  <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
                    {values?.title ?? 'Valores'}
                  </h3>
                </div>
                {values?.pendingApproval && <Badge tone="warning">Contenido propuesto</Badge>}
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {values?.items?.map((value) => (
                  <div key={value.title} className="rounded-2xl bg-mist p-5 dark:bg-white/[0.04]">
                    <p className="text-sm font-bold text-navy-900 dark:text-white">{value.title}</p>
                    <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{value.text}</p>
                  </div>
                ))}
              </div>
              {values?.note && <p className="mt-5 text-[11px] text-slate-400">{values.note}</p>}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal>
              <SectionHeading
                eyebrow="Cómo trabajamos"
                title="Principios que sostienen la experiencia."
                description="Decisiones de producto y desarrollo que priorizan la confianza, la claridad y la evolución sostenida."
              />
              <div className="mt-8 space-y-3">
                {principles.map((principle) => (
                  <div
                    key={principle.title}
                    className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-ink-800"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700 dark:bg-white/5 dark:text-cyan-300">
                      <principle.icon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-navy-900 dark:text-white">{principle.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{principle.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-soft dark:border-white/10 dark:bg-ink-800">
                <span className="eyebrow">Ecosistema</span>
                <h3 className="mt-4 font-display text-xl font-bold text-navy-900 dark:text-white">
                  Personas y negocios conectados
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Tres roles, tres experiencias y una misma plataforma. Cada uno cuenta con herramientas
                  adaptadas a su responsabilidad.
                </p>
                <div className="mt-6 space-y-3">
                  {roleDescriptions.map((role) => (
                    <div
                      key={role.title}
                      className="flex items-start gap-3 rounded-xl border border-slate-100 bg-mist p-4 dark:border-white/5 dark:bg-white/[0.03]"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-navy-700 shadow-sm dark:bg-white/5 dark:text-cyan-300">
                        <role.icon className="size-4" aria-hidden />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-navy-900 dark:text-white">{role.title}</p>
                        <p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{role.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Link
                  to="/servicios"
                  className={buttonStyles({ variant: 'outline', size: 'md', fullWidth: true, className: 'mt-6' })}
                >
                  Explorar los servicios <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand
        title="Construyamos juntos la siguiente etapa."
        description="Crea tu cuenta o escríbenos si quieres conocer más sobre la plataforma y sus servicios."
        secondaryLabel="Contactar al equipo"
        secondaryTo="/contacto"
      />
    </>
  );
}
