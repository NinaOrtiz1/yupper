import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock3, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Breadcrumbs } from '@/components/public/Breadcrumbs';
import { ServiceIcon } from '@/components/ServiceIcon';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { ErrorState, PageLoader } from '@/components/ui/Feedback';
import { useServices } from '@/hooks/usePublicData';
import { humanRole, statusLabel, statusTone } from '@/lib/format';
import { NotFoundPage } from './NotFoundPage';

export function FutureServicePage({ preview = false }: { preview?: boolean }) {
  const { slug } = useParams();
  const { services, isLoading, isError, refetch } = useServices();
  const service = services.find((item) => item.slug === slug);

  if (isLoading) return <PageLoader />;
  if (isError) {
    return (
      <div className="container-page section-pad">
        <ErrorState title="No pudimos cargar el estado del servicio" onRetry={() => { void refetch(); }} />
      </div>
    );
  }
  if (!service) return <NotFoundPage />;
  if (service.status === 'ACTIVE' && !preview) {
    return <Navigate to={`/servicios/${service.slug}`} replace />;
  }

  const isComingSoon = service.status === 'COMING_SOON';
  const isDevelopment = service.status === 'IN_DEVELOPMENT';
  const status = isDevelopment ? 'IN_DEVELOPMENT' : isComingSoon ? 'COMING_SOON' : service.status;

  return (
    <>
      <Seo
        title={`${service.name} — próximamente | YUPPER`}
        description={service.shortDescription}
        path={`/servicios/proximamente/${service.slug}`}
      />

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page">
          <Breadcrumbs
            items={[
              { label: 'Servicios', to: '/servicios' },
              { label: 'Próximamente', to: '/servicios' },
              { label: service.name },
            ]}
          />

          <div className="yupper-card overflow-hidden">
            <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_0.85fr] lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] text-[rgb(var(--brand-yellow-rgb))]">
                    <ServiceIcon name={service.icon ?? service.slug} className="size-6" />
                  </span>
                  <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
                </div>

                <h1 className="mt-5 font-display text-3xl font-bold text-[rgb(var(--theme-text-rgb))] sm:text-4xl">
                  {service.name}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-[rgb(var(--theme-muted-rgb))]">
                  {service.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to={preview ? '/admin/contenido' : '/servicios'} className={buttonStyles({ variant: 'outline', size: 'md' })}>
                    <ArrowLeft className="size-4" aria-hidden />
                    {preview ? 'Volver al contenido' : 'Volver al catálogo'}
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-surface-rgb))] p-5 shadow-soft">
                <div className="flex items-center gap-2 text-[rgb(var(--brand-yellow-rgb))]">
                  <Clock3 className="size-5" aria-hidden />
                  <span className="text-sm font-bold uppercase tracking-[0.14em]">Estado del módulo</span>
                </div>
                <p className="mt-4 text-[15px] leading-7 text-[rgb(var(--theme-text-rgb))]">
                  {isDevelopment
                    ? 'Este módulo independiente está en desarrollo activo. Estamos afinando la experiencia y sus integraciones; el flujo web actual de Delivery se mantiene disponible.'
                    : service.status === 'DISABLED'
                      ? 'Este servicio está deshabilitado y no acepta pedidos ni operaciones.'
                      : 'Este módulo está planeado para una futura versión. Las solicitudes actuales se mantienen disponibles desde YUPPER.'}
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl bg-[rgb(var(--theme-raised-rgb))] p-3">
                    <Users className="size-4 text-[rgb(var(--brand-yellow-rgb))]" aria-hidden />
                    <span className="text-sm text-[rgb(var(--theme-text-rgb))]">
                      Roles previstos: {service.roles?.map(humanRole).join(', ') ?? 'Clientes y negocios'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-[rgb(var(--theme-raised-rgb))] p-3">
                    <ShieldCheck className="size-4 text-[rgb(var(--brand-yellow-rgb))]" aria-hidden />
                    <span className="text-sm text-[rgb(var(--theme-text-rgb))]">
                      Acceso diferenciado por rol y permisos del servidor.
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-[rgb(var(--theme-raised-rgb))] p-3">
                    <Sparkles className="size-4 text-[rgb(var(--brand-yellow-rgb))]" aria-hidden />
                    <span className="text-sm text-[rgb(var(--theme-text-rgb))]">
                      Experiencia pensada para crecer dentro de la superapp YUPPER.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
