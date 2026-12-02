import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { History, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Seo } from '@/components/Seo';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { api, queryString } from '@/lib/api';
import { formatDate } from '@/lib/format';

interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  createdAt: string;
}

const actionLabels: Record<string, string> = {
  LOGIN: 'Inicio de sesión',
  LOGIN_GOOGLE: 'Inicio de sesión con Google',
  LOGOUT: 'Cierre de sesión',
  REGISTER: 'Registro de cuenta',
  UPDATE_PROFILE: 'Actualización de perfil',
  CHANGE_PASSWORD: 'Cambio de contraseña',
  PASSWORD_RESET_REQUEST: 'Solicitud de recuperación',
  PASSWORD_RESET: 'Contraseña restablecida',
  CREATE_REQUEST: 'Solicitud creada',
  CANCEL_REQUEST: 'Solicitud cancelada',
  CLAIM_REQUEST: 'Solicitud tomada',
  DRIVER_UPDATE_REQUEST: 'Estado actualizado por repartidor',
  MERCHANT_UPDATE_REQUEST: 'Estado actualizado por comercio',
  CREATE_PRODUCT: 'Producto creado',
  UPDATE_PRODUCT: 'Producto actualizado',
  DELETE_PRODUCT: 'Producto eliminado',
  UPDATE_MERCHANT: 'Perfil de comercio actualizado',
  DRIVER_AVAILABLE: 'Disponibilidad activada',
  DRIVER_UNAVAILABLE: 'Disponibilidad desactivada',
};

export function ActivityPage() {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ['account', 'activity', page],
    queryFn: () =>
      api.get<{ logs: ActivityLog[]; meta: { page: number; pageSize: number; total: number } }>(
        `/account/activity${queryString({ page, pageSize: 15 })}`,
      ),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Mi actividad — YUPPER" description="Historial de acciones de tu cuenta." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Seguridad"
          title="Mi actividad"
          description="Consulta los eventos recientes registrados en tu cuenta."
        />

        <Card>
          <CardBody className="p-0">
            {query.isLoading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3, 4, 5].map((item) => (
                  <Skeleton key={item} className="h-12 w-full" />
                ))}
              </div>
            ) : query.isError ? (
              <ErrorState className="m-5" onRetry={() => void query.refetch()} />
            ) : !data?.logs.length ? (
              <EmptyState
                className="m-5 border-0 bg-transparent"
                icon={<History className="size-6" />}
                title="Sin actividad registrada"
                description="Las acciones importantes de tu cuenta aparecerán en este historial."
              />
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-white/10">
                {data.logs.map((log) => (
                  <li key={log.id} className="flex items-center gap-4 px-5 py-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300">
                      <ShieldCheck className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-navy-900 dark:text-white">
                        {actionLabels[log.action] ?? 'Actividad de la cuenta'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {log.entity}
                        {log.entityId ? ` · ${log.entityId.slice(0, 12)}` : ''}
                      </p>
                    </div>
                    <p className="shrink-0 text-[11px] text-slate-400">{formatDate(log.createdAt, true)}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        {data && data.meta.total > 0 && (
          <Pagination
            page={data.meta.page}
            pages={Math.ceil(data.meta.total / data.meta.pageSize)}
            total={data.meta.total}
            onPageChange={setPage}
          />
        )}
      </div>
    </>
  );
}
