import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, CircleDashed, Truck, Users } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/public/PageHero';
import { SectionHeading } from '@/components/public/SectionHeading';
import { ServiceCard } from '@/components/public/ServiceCard';
import { CtaBand } from '@/components/public/CtaBand';
import { Badge } from '@/components/ui/Badge';
import { ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { buttonStyles } from '@/components/ui/Button';
import { serviceCatalogGroups, fallbackServices } from '@/lib/fallbacks';
import { useServices } from '@/hooks/usePublicData';

const groupIcons = [Truck, BriefcaseBusiness, Users, CircleDashed];

export function ServicesPage() {
  const { services, isLoading, isError, refetch } = useServices();

  return (
    <>
      <Seo
        title="Servicios — YUPPER"
        description="Consulta DELIVERY, el servicio operativo de YUPPER, y conoce los módulos que llegarán próximamente."
        path="/servicios"
      />
      <PageHero
        eyebrow="Servicios"
        title="Un ecosistema que crece contigo."
        description="DELIVERY es el servicio disponible. Conservamos la información de los demás módulos y señalamos con claridad cuáles están en desarrollo o próximamente."
        breadcrumbs={[{ label: 'Servicios' }]}
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/crear-cuenta?rol=CUSTOMER" className={buttonStyles({ variant: 'primary', size: 'md' })}>
            Crear cuenta de cliente <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link to="/crear-cuenta?rol=MERCHANT" className={buttonStyles({ variant: 'outline', size: 'md' })}>
            Registrarme como socio
          </Link>
        </div>
      </PageHero>

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Catálogo"
              title="Servicios y funcionalidades de YUPPER."
              description="Las categorías conservan la visión original del producto. Solo los módulos activos permiten continuar a un flujo operativo."
              align="center"
            />
          </Reveal>

          <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {serviceCatalogGroups.map((group, index) => {
              const Icon = groupIcons[index] ?? CircleDashed;
              return (
                <Reveal key={group.label} delay={index * 45}>
                  <article className="h-full rounded-3xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-5 shadow-soft">
                    <span className="grid size-11 place-items-center rounded-2xl bg-[rgb(var(--brand-yellow-rgb)/0.14)] text-[rgb(var(--brand-yellow-ink))]">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-[rgb(var(--theme-text-rgb))]">
                      {group.label}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">
                      {group.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {group.items.map((slug) => {
                        const service = services.find((item) => item.slug === slug);
                        const original = fallbackServices.find((item) => item.slug === slug);
                        const label = service?.name ?? original?.name ?? slug;
                        const active = slug === 'delivery' && service?.status === 'ACTIVE';

                        return active ? (
                          <Link
                            key={slug}
                            to="/servicios/delivery"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--brand-yellow-rgb)/0.5)] bg-[rgb(var(--brand-yellow-rgb)/0.12)] px-3 py-1.5 text-xs font-bold text-[rgb(var(--brand-yellow-ink))] hover:bg-[rgb(var(--brand-yellow-rgb)/0.22)]"
                          >
                            {label} <Badge tone="success">Disponible</Badge>
                          </Link>
                        ) : (
                          <span
                            key={slug}
                            aria-disabled="true"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] px-3 py-1.5 text-xs font-semibold text-[rgb(var(--theme-muted-rgb))]"
                          >
                            {label} <Badge tone="neutral">Próximamente</Badge>
                          </span>
                        );
                      })}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad border-y border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))]">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Disponibilidad"
              title="Una opción activa, el resto claramente identificado."
              description="Las tarjetas muestran el estado informado por YUPPER. Los módulos futuros no aceptan pedidos ni abren procesos incompletos."
            />
          </Reveal>

          <div className="mt-9 grid gap-6 lg:grid-cols-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, index) => <SkeletonCard key={index} />)
            ) : isError ? (
              <div className="lg:col-span-3">
                <ErrorState
                  title="No pudimos cargar los servicios"
                  description="Puedes reintentar o volver más tarde."
                  onRetry={() => { void refetch(); }}
                />
              </div>
            ) : services.length > 0 ? (
              services.map((service, index) => (
                <Reveal key={service.id} delay={index * 60}>
                  <ServiceCard service={service} />
                </Reveal>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-[rgb(var(--theme-border-rgb))] p-8 text-center lg:col-span-3">
                <p className="font-semibold text-[rgb(var(--theme-text-rgb))]">
                  El catálogo detallado aún no tiene publicaciones.
                </p>
                <p className="mt-2 text-sm text-[rgb(var(--theme-muted-rgb))]">
                  La información institucional y las descargas siguen disponibles en el sitio.
                </p>
              </div>
            )}
          </div>

          <p className="mt-6 text-center text-sm leading-6 text-[rgb(var(--theme-muted-rgb))]">
            DELIVERY es el único servicio operativo; las demás experiencias se muestran como próximas o en desarrollo.
          </p>
        </div>
      </section>

      <CtaBand
        title="Forma parte del ecosistema YUPPER."
        description="Crea una cuenta como cliente o registra tu comercio como socio."
        primaryLabel="Crear cuenta"
        primaryTo="/crear-cuenta?rol=CUSTOMER"
        secondaryLabel="Conocer YUPPER"
        secondaryTo="/nosotros"
      />
    </>
  );
}
