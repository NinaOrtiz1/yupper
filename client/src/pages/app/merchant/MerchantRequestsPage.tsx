import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, CheckCircle2, Play, ShoppingBag, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestCard } from '@/components/dashboard/RequestCard';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { ConfirmDialog } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Tabs } from '@/components/ui/Tabs';
import { useToast } from '@/context/ToastContext';
import { api, ApiError, queryString } from '@/lib/api';
import type { ServiceRequest } from '@/lib/types';

interface RequestsResponse {
  requests: ServiceRequest[];
  meta: { page: number; pageSize: number; total: number; pages: number };
}

const tabs = [
  { value: '', label: 'Todas' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'ACCEPTED', label: 'Aceptadas' },
  { value: 'IN_PROGRESS', label: 'En curso' },
  { value: 'COMPLETED', label: 'Completadas' },
  { value: 'CANCELLED', label: 'Canceladas' },
];

type StatusAction = 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export function MerchantRequestsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<ServiceRequest | null>(null);
  const { show } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['merchant', 'requests', { status, page }],
    queryFn: () =>
      api.get<RequestsResponse>(
        `/merchant/requests${queryString({ status: status || undefined, page, pageSize: 10 })}`,
      ),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, next }: { id: string; next: StatusAction }) =>
      api.patch(`/merchant/requests/${id}/status`, { status: next }),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['merchant'] });
      await queryClient.invalidateQueries({ queryKey: ['notifications'] });
      setCancelTarget(null);
      show({
        title:
          variables.next === 'ACCEPTED'
            ? 'Solicitud aceptada'
            : variables.next === 'IN_PROGRESS'
              ? 'Solicitud en curso'
              : variables.next === 'COMPLETED'
                ? 'Solicitud completada'
                : 'Solicitud cancelada',
        tone: variables.next === 'CANCELLED' ? 'warning' : 'success',
      });
    },
    onError: (error) =>
      show({
        title: 'No fue posible actualizar la solicitud',
        description: error instanceof ApiError ? error.message : undefined,
        tone: 'error',
      }),
  });

  const data = query.data;
  const isPending = (request: ServiceRequest, next: StatusAction) =>
    updateStatus.isPending &&
    updateStatus.variables?.id === request.id &&
    updateStatus.variables.next === next;

  const actionsFor = (request: ServiceRequest) => {
    const actions = [];
    if (request.status === 'PENDING') {
      actions.push(
        <Button
          key="accept"
          size="sm"
          onClick={() => updateStatus.mutate({ id: request.id, next: 'ACCEPTED' })}
          loading={isPending(request, 'ACCEPTED')}
          leftIcon={<Check className="size-4" />}
        >
          Aceptar
        </Button>,
      );
    }
    if (['ACCEPTED', 'ASSIGNED'].includes(request.status)) {
      actions.push(
        <Button
          key="start"
          size="sm"
          onClick={() => updateStatus.mutate({ id: request.id, next: 'IN_PROGRESS' })}
          loading={isPending(request, 'IN_PROGRESS')}
          leftIcon={<Play className="size-4" />}
        >
          Iniciar
        </Button>,
      );
    }
    if (request.status === 'IN_PROGRESS') {
      actions.push(
        <Button
          key="complete"
          size="sm"
          variant="secondary"
          onClick={() => updateStatus.mutate({ id: request.id, next: 'COMPLETED' })}
          loading={isPending(request, 'COMPLETED')}
          leftIcon={<CheckCircle2 className="size-4" />}
        >
          Completar
        </Button>,
      );
    }
    if (!['COMPLETED', 'CANCELLED'].includes(request.status)) {
      actions.push(
        <Button
          key="cancel"
          size="sm"
          variant="ghost"
          onClick={() => setCancelTarget(request)}
          leftIcon={<XCircle className="size-4" />}
          className="text-coral-600 hover:bg-coral-50 dark:text-coral-400 dark:hover:bg-coral-500/10"
        >
          Cancelar
        </Button>,
      );
    }
    return actions.length ? actions : undefined;
  };

  return (
    <>
      <Seo title="Solicitudes del comercio — YUPPER" description="Gestiona las solicitudes recibidas." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Comercio"
          title="Solicitudes recibidas"
          description="Acepta, inicia y completa las solicitudes enviadas por clientes."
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
            icon={<ShoppingBag className="size-6" />}
            title={status ? 'No hay solicitudes en este estado' : 'Sin solicitudes por ahora'}
            description={
              status
                ? 'Prueba con otro estado para encontrar la solicitud.'
                : 'Las solicitudes de clientes aparecerán en esta sección.'
            }
          />
        ) : (
          <div className="space-y-3">
            {data.requests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                showCustomer
                showMerchant={false}
                showDriver
                actions={actionsFor(request)}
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
        onConfirm={() =>
          cancelTarget && updateStatus.mutate({ id: cancelTarget.id, next: 'CANCELLED' })
        }
        loading={updateStatus.isPending}
        danger
        title="Cancelar solicitud"
        description={`¿Confirmas que deseas cancelar la solicitud ${cancelTarget?.reference ?? ''}? El cliente recibirá una notificación.`}
        confirmLabel="Sí, cancelar"
      />
    </>
  );
}
