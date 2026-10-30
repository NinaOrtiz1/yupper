import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Bell, Car, CheckCircle2, History, Radio, Route } from 'lucide-react';
import { DriverRequestActions } from '@/components/dashboard/DriverRequestActions';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestCard } from '@/components/dashboard/RequestCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { Toggle } from '@/components/ui/Toggle';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import type { ServiceRequest } from '@/lib/types';

interface DriverOverview {
  stats: {
    isAvailable: boolean;
    assignedCount: number;
    poolCount: number;
    completedCount: number;
    unread: number;
  };
  assigned: ServiceRequest[];
  pool: ServiceRequest[];
  history: ServiceRequest[];
}

export function DriverOverviewPage() {
  const { user, setUser } = useAuth();
  const { show } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['driver', 'overview'],
    queryFn: () => api.get<DriverOverview>('/driver/overview'),
  });

  const availability = useMutation({
    mutationFn: (isAvailable: boolean) => api.patch<{ isAvailable: boolean }>('/driver/availability', { isAvailable }),
    onSuccess: async (data) => {
      if (user) setUser({ ...user, isAvailable: data.isAvailable });
      await queryClient.invalidateQueries({ queryKey: ['driver'] });
      show({
        title: data.isAvailable ? 'Disponibilidad activada' : 'Disponibilidad desactivada',
        description: data.isAvailable
          ? 'Ya puedes recibir y tomar solicitudes.'
          : 'No recibirás nuevas asignaciones mientras estés desconectado.',
        tone: data.isAvailable ? 'success' : 'info',
      });
    },
    onError: () => show({ title: 'No fue posible cambiar la disponibilidad', tone: 'error' }),
  });

  const data = query.data;
  const isAvailable = data?.stats.isAvailable ?? user?.isAvailable ?? false;

  return (
    <>
      <Seo title="Panel de conductor — YUPPER" description="Gestiona tus servicios como conductor." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Conductor"
          title={`Hola, ${user?.firstName ?? ''}`}
          description="Administra tu disponibilidad, toma solicitudes y actualiza el avance de tus servicios."
          actions={
            <>
              <Link to="/app/conductor/solicitudes" className={buttonStyles({ variant: 'primary', size: 'md' })}>
                <Route className="size-4" aria-hidden /> Ver solicitudes
              </Link>
              <Link to="/app/conductor/historial" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                Historial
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
                label="Asignadas activas"
                value={data?.stats.assignedCount ?? '—'}
                icon={Car}
                tone="coral"
                hint="Servicios que tienes en curso."
              />
              <StatCard
                label="Disponibles"
                value={data?.stats.poolCount ?? '—'}
                icon={Radio}
                tone="cyan"
                hint="Solicitudes sin conductor asignado."
              />
              <StatCard
                label="Completadas"
                value={data?.stats.completedCount ?? '—'}
                icon={CheckCircle2}
                tone="emerald"
                hint="Total de servicios finalizados."
              />
              <StatCard
                label="Sin leer"
                value={data?.stats.unread ?? '—'}
                icon={Bell}
                tone="amber"
                hint="Notificaciones pendientes."
              />
            </div>

            <Card>
              <CardBody className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span
                    className={
                      isAvailable
                        ? 'relative grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300'
                        : 'grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                    }
                  >
                    {isAvailable && (
                      <span className="absolute inset-0 rounded-xl bg-emerald-500/20 animate-pulse-ring" aria-hidden />
                    )}
                    <Radio className="size-5" aria-hidden />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-navy-900 dark:text-white">Disponibilidad</p>
                      <Badge tone={isAvailable ? 'success' : 'neutral'} dot>
                        {isAvailable ? 'En línea' : 'Desconectado'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {isAvailable
                        ? 'Puedes recibir solicitudes de servicio.'
                        : 'Activa tu disponibilidad para recibir solicitudes.'}
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={isAvailable}
                  onChange={(checked) => availability.mutate(checked)}
                  label="Disponible para servicios"
                  disabled={availability.isPending}
                />
              </CardBody>
            </Card>

            <div className="grid gap-6 xl:grid-cols-2">
              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Servicios asignados</h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Tus servicios activos.</p>
                  </div>
                  <Link
                    to="/app/conductor/solicitudes"
                    className="inline-flex items-center gap-1 text-xs font-bold text-coral-600 hover:underline dark:text-coral-400"
                  >
                    Gestionar <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </CardHeader>
                <CardBody className="space-y-3">
                  {query.isLoading ? (
                    <>
                      <SkeletonCard />
                      <SkeletonCard />
                    </>
                  ) : data?.assigned.length ? (
                    data.assigned.map((request) => (
                      <RequestCard
                        key={request.id}
                        request={request}
                        showCustomer
                        actions={<DriverRequestActions request={request} mode="assigned" />}
                      />
                    ))
                  ) : (
                    <EmptyState
                      icon={<Car className="size-6" />}
                      title="Sin servicios asignados"
                      description="Toma una solicitud disponible para comenzar."
                    />
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Solicitudes disponibles</h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Sin conductor asignado.</p>
                  </div>
                  <Link
                    to="/app/conductor/solicitudes"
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
                  ) : data?.pool.length ? (
                    data.pool.map((request) => (
                      <RequestCard
                        key={request.id}
                        request={request}
                        actions={<DriverRequestActions request={request} mode="pool" />}
                      />
                    ))
                  ) : (
                    <EmptyState
                      icon={<Radio className="size-6" />}
                      title="No hay solicitudes disponibles"
                      description="Las nuevas solicitudes aparecerán aquí cuando estén disponibles."
                    />
                  )}
                </CardBody>
              </Card>
            </div>

            {data?.history.length ? (
              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Últimos servicios cerrados</h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Historial reciente.</p>
                  </div>
                  <History className="size-4 text-slate-400" aria-hidden />
                </CardHeader>
                <CardBody className="space-y-3">
                  {data.history.map((request) => (
                    <RequestCard key={request.id} request={request} compact showCustomer />
                  ))}
                </CardBody>
              </Card>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
