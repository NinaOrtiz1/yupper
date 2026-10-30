import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarCheck, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestCard } from '@/components/dashboard/RequestCard';
import { Seo } from '@/components/Seo';
import { Button, buttonStyles } from '@/components/ui/Button';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { ConfirmDialog } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Tabs } from '@/components/ui/Tabs';
import { useToast } from '@/context/ToastContext';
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

export function CustomerRequestsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<ServiceRequest | null>(null);
  const { show } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['customer', 'requests', { status, page }],
    queryFn: () =>
      api.get<RequestsResponse>(
        `/customer/requests${queryString({ status: status || undefined, page, pageSize: 10 })}`,
      ),
  });

  const cancelRequest = useMutation({
    mutationFn: (id: string) => api.patch(`/customer/requests/${id}/cancel`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['customer'] });
      setCancelTarget(null);
      show({ title: 'Solicitud cancelada', tone: 'success' });
    },
    onError: () => show({ title: 'No fue posible cancelar la solicitud', tone: 'error' }),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Mis solicitudes — YUPPER" description="Consulta y gestiona tus solicitudes." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Cliente"
          title="Mis solicitudes"
          description="Sigue el avance de cada solicitud enviada a un comercio."
          actions={
            <Link to="/app/comercios" className={buttonStyles({ variant: 'primary', size: 'md' })}>
              Nueva solicitud
            </Link>
          }
        />

        <Tabs
          ariaLabel="Filtrar solicitudes por estado"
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
            icon={<CalendarCheck className="size-6" />}
            title={status ? 'No hay solicitudes en este estado' : 'Aún no tienes solicitudes'}
            description={
              status
                ? 'Prueba con otro filtro para ver tus solicitudes.'
                : 'Explora los comercios disponibles y envía tu primera solicitud.'
            }
            action={
              !status ? (
                <Link to="/app/comercios" className={buttonStyles({ variant: 'primary', size: 'sm' })}>
                  Explorar comercios
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-3">
            {data.requests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                actions={
                  ['PENDING', 'ACCEPTED'].includes(request.status) ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCancelTarget(request)}
                      leftIcon={<XCircle className="size-4" />}
                      className="text-coral-600 hover:bg-coral-50 dark:text-coral-400 dark:hover:bg-coral-500/10"
                    >
                      Cancelar solicitud
                    </Button>
                  ) : undefined
                }
              />
            ))}
          </div>
        )}

        {data && data.meta.total > 0 && (
          <Pagination page={data.meta.page} pages={data.meta.pages} total={data.meta.total} onPageChange={setPage} />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && cancelRequest.mutate(cancelTarget.id)}
        loading={cancelRequest.isPending}
        danger
        title="Cancelar solicitud"
        description={`¿Confirmas que deseas cancelar la solicitud ${cancelTarget?.reference ?? ''}? Esta acción no se puede deshacer.`}
        confirmLabel="Sí, cancelar"
      />
    </>
  );
}
