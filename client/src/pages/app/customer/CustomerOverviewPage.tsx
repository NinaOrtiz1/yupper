import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Store,
  Timer,
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestCard } from '@/components/dashboard/RequestCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { Seo } from '@/components/Seo';
import { buttonStyles } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import type { MerchantSummary, ServiceRequest } from '@/lib/types';

interface CustomerOverview {
  stats: { activeCount: number; completedCount: number; unread: number; totalRequests: number };
  recentRequests: ServiceRequest[];
  recommended: MerchantSummary[];
}

export function CustomerOverviewPage() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['customer', 'overview'],
    queryFn: () => api.get<CustomerOverview>('/customer/overview'),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Mi panel — YUPPER" description="Resumen de tu actividad en YUPPER." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Cliente"
          title={`Hola, ${user?.firstName ?? ''}`}
          description="Consulta el estado de tus solicitudes y descubre comercios disponibles."
          actions={
            <>
              <Link to="/app/comercios" className={buttonStyles({ variant: 'primary', size: 'md' })}>
                <Compass className="size-4" aria-hidden /> Explorar comercios
              </Link>
              <Link to="/app/solicitudes" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                Mis solicitudes
              </Link>
            </>
          }
        />

        {query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Solicitudes activas"
                value={data?.stats.activeCount ?? '—'}
                icon={Timer}
                tone="coral"
                hint="Pendientes, aceptadas o en curso."
              />
              <StatCard
                label="Completadas"
                value={data?.stats.completedCount ?? '—'}
                icon={CheckCircle2}
                tone="emerald"
                hint="Servicios finalizados correctamente."
              />
              <StatCard
                label="Total histórico"
                value={data?.stats.totalRequests ?? '—'}
                icon={CalendarCheck}
                tone="cyan"
                hint="Solicitudes activas y completadas."
              />
              <StatCard
                label="Sin leer"
                value={data?.stats.unread ?? '—'}
                icon={Bell}
                tone="amber"
                hint="Notificaciones que requieren tu atención."
              />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
              <Card>
                <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Solicitudes recientes</h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Últimos movimientos de tu cuenta.</p>
                  </div>
                  <Link
                    to="/app/solicitudes"
                    className="inline-flex items-center gap-1 text-xs font-bold text-coral-600 hover:underline dark:text-coral-400"
                  >
                    Ver todas <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </CardHeader>
                <CardBody className="space-y-3">
                  {query.isLoading ? (
                    <>
                      <SkeletonCard />
                      <SkeletonCard />
                    </>
                  ) : data?.recentRequests.length ? (
                    data.recentRequests.map((request) => (
                      <RequestCard key={request.id} request={request} compact />
                    ))
                  ) : (
                    <EmptyState
                      icon={<CalendarCheck className="size-6" />}
                      title="Aún no tienes solicitudes"
                      description="Explora los comercios disponibles y envía tu primera solicitud."
                      action={
                        <Link to="/app/comercios" className={buttonStyles({ variant: 'primary', size: 'sm' })}>
                          Explorar comercios
                        </Link>
                      }
                    />
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Comercios recomendados</h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Disponibles y abiertos ahora.</p>
                  </div>
                  <Store className="size-4 text-slate-400" aria-hidden />
                </CardHeader>
                <CardBody className="space-y-3">
                  {query.isLoading ? (
                    <>
                      <SkeletonCard />
                      <SkeletonCard />
                    </>
                  ) : data?.recommended.length ? (
                    data.recommended.map((merchant) => (
                      <Link
                        key={merchant.id}
                        to={`/app/comercios/${merchant.slug}`}
                        className="flex items-center gap-3 rounded-xl border border-slate-200/80 p-3 transition hover:border-coral-300 hover:bg-coral-50/30 dark:border-white/10 dark:hover:border-coral-500/30 dark:hover:bg-coral-500/5"
                      >
                        <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-navy-900 text-white dark:bg-white dark:text-navy-900">
                          {merchant.logoUrl ? (
                            <img src={merchant.logoUrl} alt="" className="size-full object-cover" />
                          ) : (
                            <Store className="size-5" aria-hidden />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-navy-900 dark:text-white">
                            {merchant.name}
                          </span>
                          <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {merchant.category} · {merchant._count?.products ?? 0} productos
                          </span>
                        </span>
                        <ArrowRight className="size-4 shrink-0 text-slate-300" aria-hidden />
                      </Link>
                    ))
                  ) : (
                    <EmptyState
                      icon={<Store className="size-6" />}
                      title="Sin comercios disponibles"
                      description="Los comercios aprobados y abiertos aparecerán aquí."
                    />
                  )}
                </CardBody>
              </Card>
            </div>
          </>
        )}
      </div>
    </>
  );
}
