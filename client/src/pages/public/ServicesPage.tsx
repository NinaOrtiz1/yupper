import { Link } from 'react-router-dom';
import { ArrowRight, Bell, BriefcaseBusiness, CircleDashed, KeyRound, ShieldCheck, Sparkles, Truck, Users } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/public/PageHero';
import { ServiceCard } from '@/components/public/ServiceCard';
import { CtaBand } from '@/components/public/CtaBand';
import { SectionHeading } from '@/components/public/SectionHeading';
import { SkeletonCard } from '@/components/ui/Feedback';
import { buttonStyles } from '@/components/ui/Button';
import { serviceCatalogGroups } from '@/lib/fallbacks';
import { useServices } from '@/hooks/usePublicData';

const shared = [
  {
    icon: KeyRound,
    title: 'Una cuenta',
    text: 'El acceso se gestiona desde una cuenta con rol, permisos y sesión protegida.',
  },
  {
    icon: ShieldCheck,
    title: 'Seguridad verificada',
    text: 'El servidor valida el rol y los permisos antes de cada acción sensible.',
  },
  {
    icon: Bell,
    title: 'Notificaciones',
    text: 'Las novedades relevantes de cada cuenta se muestran dentro de la plataforma.',
  },
  {
    icon: Sparkles,
    title: 'Experiencia adaptable',
    text: 'La interfaz funciona en computadora, tablet y teléfono.',
  },
];

export function ServicesPage() {
  const { services, isLoading } = useServices();

  return (
    <>
      <Seo
        title="Servicios — YUPPER"
        description="Conoce el catálogo completo de YUPPER: movilidad, comercio, soporte, entregas y módulos próximos dentro de una misma superapp."
        path="/servicios"
      />
      <PageHero
        eyebrow="Servicios"
        title="Una superapp pensada para mover, vender y atender."
        description="YUPPER reúne viajes, comercio, entregas, soporte y gestión para clientes, conductores, negocios y administradores dentro de un ecosistema conectado."
        breadcrumbs={[{ label: 'Servicios' }]}
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/crear-cuenta" className={buttonStyles({ variant: 'primary', size: 'md' })}>
            Crear cuenta <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link to="/preguntas-frecuentes" className={buttonStyles({ variant: 'outline', size: 'md' })}>
            Preguntas frecuentes
          </Link>
        </div>
      </PageHero>

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Catálogo completo"
              title="Módulos de YUPPER por categoría."
              description="Cada sección representa una capa de la experiencia YUPPER y está pensada para crecer junto con el negocio, los conductores y los usuarios."
              align="center"
            />
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {serviceCatalogGroups.map((group, index) => {
              const Icon =
                group.label.includes('Movilidad')
                  ? Truck
                  : group.label.includes('Compra')
                    ? BriefcaseBusiness
                    : group.label.includes('Experiencia')
                      ? Users
                      : CircleDashed;

              return (
                <Reveal key={group.label} delay={index * 60}>
                  <div className="h-full rounded-3xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-card-rgb))] p-5 shadow-soft">
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid size-11 place-items-center rounded-2xl bg-[rgb(var(--brand-yellow-rgb)/0.12)] text-[rgb(var(--brand-yellow-rgb))]">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[rgb(var(--theme-muted-rgb))]">
                        {group.items.length} módulos
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-[rgb(var(--theme-text-rgb))]">{group.label}</h3>
                    <p className="mt-2 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">{group.description}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <Link
                          key={item}
                          to={
                            services.find((service) => service.slug === item)?.status === 'ACTIVE'
                              ? `/servicios/${item}`
                              : `/servicios/proximamente/${item}`
                          }
                          className="rounded-full border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] px-2.5 py-1 text-[11px] font-semibold text-[rgb(var(--theme-text-rgb))] transition hover:border-[rgb(var(--brand-yellow-rgb)/0.4)] hover:text-[rgb(var(--brand-yellow-rgb))]"
                        >
                          {services.find((service) => service.slug === item)?.name ?? item}
                        </Link>
                      ))}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-3">
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => <SkeletonCard key={index} />)
              : services.map((service, index) => (
                  <Reveal key={service.id} delay={index * 70}>
                    <ServiceCard service={service} />
                  </Reveal>
                ))}
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">
            La disponibilidad por servicio puede variar. Las funciones marcadas como próximas o en desarrollo
            aún no están habilitadas para ejecución real.
          </p>
        </div>
      </section>

      <section className="section-pad border-y border-slate-200 bg-white dark:border-white/10 dark:bg-ink-800/40">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Base compartida"
              title="Lo que todos los servicios tienen en común."
              description="Independientemente del rol, la plataforma mantiene una base coherente de acceso, seguridad y experiencia."
              align="center"
            />
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {shared.map((item, index) => (
              <Reveal key={item.title} delay={index * 60}>
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-ink-800">
                  <span className="grid size-11 place-items-center rounded-xl bg-navy-50 text-navy-700 dark:bg-white/5 dark:text-cyan-300">
                    <item.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-navy-900 dark:text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="¿Listo para formar parte del ecosistema?"
        description="Regístrate como cliente, conductor o comercio. El acceso web está disponible desde este momento."
        primaryLabel="Usar YUPPER Web"
        primaryTo="/app"
        secondaryLabel="Conocer la plataforma"
        secondaryTo="/nosotros"
      />
    </>
  );
}
