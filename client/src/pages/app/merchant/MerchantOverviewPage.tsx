import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  DollarSign,
  Package,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestCard } from '@/components/dashboard/RequestCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import type { MerchantSummary, ServiceRequest } from '@/lib/types';

interface MerchantOverview {
  merchant: MerchantSummary;
  stats: {
    productCount: number;
    availableCount: number;
    pending: number;
    active: number;
    completed: number;
    unread: number;
    completedTotal: number;
  };
  recentRequests: ServiceRequest[];
}

export function MerchantOverviewPage() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['merchant', 'overview'],
    queryFn: () => api.get<MerchantOverview>('/merchant/overview'),
  });

  const data = query.data;
  const merchant = data?.merchant;
  const isApproved = merchant?.status === 'APPROVED';

  return (
    <>
      <Seo title="Panel de comercio — YUPPER" description="Resumen de tu comercio." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Comercio"
          title={merchant?.name ?? `Hola, ${user?.firstName ?? ''}`}
          description="Gestiona tu catálogo, solicitudes y la información pública de tu comercio."
          actions={
            <>
              <Link to="/app/negocio/productos" className={buttonStyles({ variant: 'primary', size: 'md' })}>
                <Package className="size-4" aria-hidden /> Productos
              </Link>
              <Link to="/app/negocio/solicitudes" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                Ver solicitudes
              </Link>
            </>
          }
        />

        {merchant && merchant.status !== 'APPROVED' && (
          <div
            className={
              merchant.status === 'SUSPENDED'
                ? 'flex items-start gap-3 rounded-2xl border border-coral-200 bg-coral-50 p-4 dark:border-coral-500/20 dark:bg-coral-500/5'
                : 'flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5'
            }
          >
            <AlertTriangle
              className={
                merchant.status === 'SUSPENDED'
                  ? 'mt-0.5 size-5 shrink-0 text-coral-600 dark:text-coral-400'
                  : 'mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400'
              }
              aria-hidden
            />
            <div>
              <p className="text-sm font-bold text-navy-900 dark:text-white">
                {merchant.status === 'SUSPENDED' ? 'Comercio suspendido' : 'Comercio pendiente de aprobación'}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                {merchant.status === 'SUSPENDED'
                  ? 'Tu comercio no está visible para los clientes. Revisa el centro de ayuda o contacta a administración.'
                  : 'Puedes completar el perfil de tu comercio, pero no publicar productos hasta recibir la aprobación.'}
              </p>
            </div>
          </div>
        )}

        {query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
              <StatCard
                label="Productos"
                value={data?.stats.productCount ?? '—'}
                icon={Package}
                tone="navy"
                hint={`${data?.stats.availableCount ?? 0} disponibles`}
              />
              <StatCard
                label="Pendientes"
                value={data?.stats.pending ?? '—'}
                icon={ShoppingBag}
                tone="amber"
                hint="Solicitudes por aceptar."
              />
              <StatCard
                label="Activas"
                value={data?.stats.active ?? '—'}
                icon={Store}
                tone="coral"
                hint="Aceptadas o en curso."
              />
              <StatCard
                label="Completadas"
                value={data?.stats.completed ?? '—'}
                icon={CheckCircle2}
                tone="emerald"
                hint="Servicios finalizados."
              />
              <StatCard
                label="Ingresos"
                value={formatCurrency(data?.stats.completedTotal)}
                icon={DollarSign}
                tone="cyan"
                hint="Total de solicitudes completadas."
              />
              <StatCard
                label="Sin leer"
                value={data?.stats.unread ?? '—'}
                icon={Bell}
                tone="slate"
                hint="Notificaciones pendientes."
              />
            </div>

            {!isApproved && !query.isLoading && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 dark:border-white/10 dark:bg-ink-800/80 dark:text-slate-400">
                <Badge tone={merchant?.status === 'SUSPENDED' ? 'danger' : 'warning'} dot>
                  {merchant?.status === 'SUSPENDED' ? 'Suspendido' : 'Pendiente'}
                </Badge>
                La publicación de productos y el catálogo público se habilitan cuando administración aprueba el
                comercio.
              </div>
            )}

            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Solicitudes recientes</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Últimos pedidos, reservas o cotizaciones recibidas.
                  </p>
                </div>
                <Link
                  to="/app/negocio/solicitudes"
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
                    <RequestCard key={request.id} request={request} showCustomer showMerchant={false} />
                  ))
                ) : (
                  <EmptyState
                    icon={<ShoppingBag className="size-6" />}
                    title="Aún no hay solicitudes"
                    description="Cuando un cliente envíe una solicitud aparecerá aquí."
                    action={
                      <Link to="/app/negocio/productos" className={buttonStyles({ variant: 'outline', size: 'sm' })}>
                        Gestionar productos
                      </Link>
                    }
                  />
                )}
              </CardBody>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
