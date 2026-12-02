import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Car, RefreshCw, Route } from 'lucide-react';
import { DriverRequestActions } from '@/components/dashboard/DriverRequestActions';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestCard } from '@/components/dashboard/RequestCard';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { Tabs } from '@/components/ui/Tabs';
import { api, queryString } from '@/lib/api';
import type { ServiceRequest } from '@/lib/types';

interface RequestsResponse {
  requests: ServiceRequest[];
  meta: { page: number; pageSize: number; total: number; pages: number };
}

export function DriverRequestsPage() {
  const [scope, setScope] = useState<'assigned' | 'available'>('assigned');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['driver', 'requests', { scope, page }],
    queryFn: () =>
      api.get<RequestsResponse>(`/driver/requests${queryString({ scope, page, pageSize: 10 })}`),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Solicitudes de repartidor — YUPPER" description="Toma y gestiona solicitudes." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Repartidor"
          title="Solicitudes"
          description="Toma nuevas solicitudes o actualiza el estado de los servicios que ya tienes asignados."
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => void query.refetch()}
              loading={query.isFetching}
              leftIcon={<RefreshCw className="size-4" />}
            >
              Actualizar
            </Button>
          }
        />

        <Tabs
          ariaLabel="Tipo de solicitudes"
          value={scope}
          onChange={(value) => {
            setScope(value as 'assigned' | 'available');
            setPage(1);
          }}
          items={[
            { value: 'assigned', label: 'Mis servicios' },
            { value: 'available', label: 'Disponibles' },
          ]}
        />

        {query.isLoading ? (
          <div className="space-y-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : !data?.requests.length ? (
          <EmptyState
            icon={scope === 'assigned' ? <Route className="size-6" /> : <Car className="size-6" />}
            title={scope === 'assigned' ? 'No tienes servicios activos' : 'No hay solicitudes disponibles'}
            description={
              scope === 'assigned'
                ? 'Cuando tomes una solicitud aparecerá aquí con sus acciones de seguimiento.'
                : 'Las solicitudes sin repartidor asignado aparecerán en esta lista.'
            }
            action={
              scope === 'assigned' ? (
                <Button variant="outline" size="sm" onClick={() => setScope('available')}>
                  Ver solicitudes disponibles
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-3">
            {data.requests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                showCustomer={scope === 'assigned'}
                actions={
                  <DriverRequestActions
                    request={request}
                    mode={scope === 'available' ? 'pool' : 'assigned'}
                  />
                }
              />
            ))}
          </div>
        )}

        {data && data.meta.total > 0 && (
          <Pagination page={data.meta.page} pages={data.meta.pages} total={data.meta.total} onPageChange={setPage} />
        )}
      </div>
    </>
  );
}
