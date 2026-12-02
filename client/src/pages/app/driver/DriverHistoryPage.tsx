import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { History } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestCard } from '@/components/dashboard/RequestCard';
import { Seo } from '@/components/Seo';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { api, queryString } from '@/lib/api';
import type { ServiceRequest } from '@/lib/types';

interface HistoryResponse {
  requests: ServiceRequest[];
  meta: { page: number; pageSize: number; total: number; pages: number };
}

export function DriverHistoryPage() {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ['driver', 'history', page],
    queryFn: () =>
      api.get<HistoryResponse>(`/driver/requests${queryString({ scope: 'history', page, pageSize: 10 })}`),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Historial del repartidor — YUPPER" description="Solicitudes completadas y canceladas." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Repartidor"
          title="Historial"
          description="Consulta los servicios que completaste o cancelaste."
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
            icon={<History className="size-6" />}
            title="Historial vacío"
            description="Los servicios completados o cancelados aparecerán aquí."
          />
        ) : (
          <div className="space-y-3">
            {data.requests.map((request) => (
              <RequestCard key={request.id} request={request} showCustomer />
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
