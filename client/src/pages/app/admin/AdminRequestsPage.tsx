import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestCard } from '@/components/dashboard/RequestCard';
import { Seo } from '@/components/Seo';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { Tabs } from '@/components/ui/Tabs';
import { api, queryString } from '@/lib/api';
import type { ServiceRequest } from '@/lib/types';

interface RequestsResponse {
  requests: ServiceRequest[];
  meta: { page: number; pageSize: number; total: number; pages: number };
}

const tabs = [
  { value: '', label: 'Todas' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'ACCEPTED', label: 'Aceptadas' },
  { value: 'ASSIGNED', label: 'Asignadas' },
  { value: 'IN_PROGRESS', label: 'En curso' },
  { value: 'COMPLETED', label: 'Completadas' },
  { value: 'CANCELLED', label: 'Canceladas' },
];

export function AdminRequestsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['admin', 'requests', { status, page }],
    queryFn: () =>
      api.get<RequestsResponse>(
        `/admin/requests${queryString({ status: status || undefined, page, pageSize: 10 })}`,
      ),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Solicitudes — Administración YUPPER" description="Supervisa solicitudes de la plataforma." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Administración"
          title="Solicitudes"
          description="Consulta todas las solicitudes generadas entre clientes, comercios y conductores."
        />

        <Tabs
          ariaLabel="Filtrar solicitudes"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          items={tabs}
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
            icon={<ClipboardList className="size-6" />}
            title="No hay solicitudes"
            description={status ? 'Prueba con otro estado.' : 'Aún no se han registrado solicitudes.'}
          />
        ) : (
          <div className="space-y-3">
            {data.requests.map((request) => (
              <RequestCard key={request.id} request={request} showCustomer showDriver />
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
