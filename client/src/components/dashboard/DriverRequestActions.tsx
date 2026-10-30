import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { api, ApiError } from '@/lib/api';
import type { ServiceRequest } from '@/lib/types';

export function DriverRequestActions({
  request,
  mode,
}: {
  request: ServiceRequest;
  mode: 'pool' | 'assigned';
}) {
  const queryClient = useQueryClient();
  const { show } = useToast();
  const [cancelOpen, setCancelOpen] = useState(false);

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['driver'] });
    await queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const fail = (error: unknown) => {
    show({
      title: 'No fue posible actualizar la solicitud',
      description: error instanceof ApiError ? error.message : undefined,
      tone: 'error',
    });
  };

  const claim = useMutation({
    mutationFn: () => api.post(`/driver/requests/${request.id}/claim`),
    onSuccess: async () => {
      await invalidate();
      show({ title: 'Solicitud tomada', description: request.reference, tone: 'success' });
    },
    onError: fail,
  });

  const updateStatus = useMutation({
    mutationFn: (status: 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED') =>
      api.patch(`/driver/requests/${request.id}/status`, { status }),
    onSuccess: async (_data, status) => {
      await invalidate();
      setCancelOpen(false);
      show({
        title:
          status === 'COMPLETED'
            ? 'Servicio completado'
            : status === 'CANCELLED'
              ? 'Solicitud cancelada'
              : 'Servicio en curso',
        tone: status === 'CANCELLED' ? 'warning' : 'success',
      });
    },
    onError: fail,
  });

  const busy = claim.isPending || updateStatus.isPending;

  if (mode === 'pool') {
    return (
      <Button
        size="sm"
        onClick={() => claim.mutate()}
        loading={claim.isPending}
        disabled={busy}
        leftIcon={<Play className="size-4" />}
      >
        Tomar solicitud
      </Button>
    );
  }

  return (
    <>
      {['ASSIGNED', 'ACCEPTED'].includes(request.status) && (
        <Button
          size="sm"
          onClick={() => updateStatus.mutate('IN_PROGRESS')}
          loading={updateStatus.isPending && updateStatus.variables === 'IN_PROGRESS'}
          disabled={busy}
          leftIcon={<Play className="size-4" />}
        >
          Iniciar servicio
        </Button>
      )}
      {request.status === 'IN_PROGRESS' && (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => updateStatus.mutate('COMPLETED')}
          loading={updateStatus.isPending && updateStatus.variables === 'COMPLETED'}
          disabled={busy}
          leftIcon={<CheckCircle2 className="size-4" />}
        >
          Completar
        </Button>
      )}
      {['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'].includes(request.status) && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setCancelOpen(true)}
          disabled={busy}
          leftIcon={<XCircle className="size-4" />}
          className="text-coral-600 hover:bg-coral-50 dark:text-coral-400 dark:hover:bg-coral-500/10"
        >
          Cancelar
        </Button>
      )}

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => updateStatus.mutate('CANCELLED')}
        loading={updateStatus.isPending}
        danger
        title="Cancelar servicio"
        description={`¿Confirmas que no puedes continuar con la solicitud ${request.reference}?`}
        confirmLabel="Sí, cancelar"
      />
    </>
  );
}
