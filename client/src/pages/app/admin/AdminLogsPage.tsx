import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ScrollText } from 'lucide-react';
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
  meta: string | null;
  ip: string | null;
  createdAt: string;
  actor?: { firstName: string; lastName: string; email: string } | null;
}

interface LogsResponse {
  logs: ActivityLog[];
  meta: { page: number; pageSize: number; total: number; pages: number };
}

const actionLabels: Record<string, string> = {
  ADMIN_UPDATE_USER: 'Usuario actualizado por administración',
  ADMIN_UPDATE_MERCHANT: 'Comercio actualizado por administración',
  APPROVE_MERCHANT: 'Comercio aprobado',
  CREATE_CATEGORY: 'Categoría creada',
  UPDATE_CATEGORY: 'Categoría actualizada',
  DELETE_CATEGORY: 'Categoría eliminada',
  CREATE_SERVICE: 'Servicio creado',
  UPDATE_SERVICE: 'Servicio actualizado',
  DELETE_SERVICE: 'Servicio eliminado',
  CREATE_NEWS: 'Noticia creada',
  UPDATE_NEWS: 'Noticia actualizada',
  DELETE_NEWS: 'Noticia eliminada',
  UPDATE_CONTENT: 'Contenido actualizado',
  BROADCAST_NOTIFICATION: 'Notificación enviada',
  UPLOAD_IMAGE: 'Imagen cargada',
  CONTACT_MESSAGE: 'Mensaje de contacto enviado',
  CREATE_REQUEST: 'Solicitud creada',
  CANCEL_REQUEST: 'Solicitud cancelada',
  REGISTER: 'Cuenta registrada',
  LOGIN: 'Inicio de sesión',
  LOGIN_GOOGLE: 'Inicio de sesión con Google',
  LOGOUT: 'Cierre de sesión',
  UPDATE_PROFILE: 'Perfil actualizado',
  CHANGE_PASSWORD: 'Contraseña actualizada',
  PASSWORD_RESET_REQUEST: 'Recuperación de contraseña solicitada',
  PASSWORD_RESET: 'Contraseña restablecida',
  UPDATE_MERCHANT: 'Comercio actualizado',
  CREATE_PRODUCT: 'Producto creado',
  UPDATE_PRODUCT: 'Producto actualizado',
  DELETE_PRODUCT: 'Producto eliminado',
  MERCHANT_UPDATE_REQUEST: 'Solicitud actualizada por comercio',
  CLAIM_REQUEST: 'Solicitud tomada por repartidor',
  DRIVER_UPDATE_REQUEST: 'Solicitud actualizada por repartidor',
};

const entityLabels: Record<string, string> = {
  User: 'Usuario',
  Merchant: 'Comercio',
  Category: 'Categoría',
  Service: 'Servicio',
  NewsPost: 'Noticia',
  SiteContent: 'Contenido del sitio',
  Notification: 'Notificación',
  Product: 'Producto',
  Request: 'Solicitud',
};

function prettyMeta(meta: string | null): string | null {
  if (!meta) return null;
  try {
    return JSON.stringify(JSON.parse(meta), null, 2);
  } catch {
    return meta;
  }
}

function humanAction(action: string): string {
  return actionLabels[action] ?? `Acción del sistema · ${action}`;
}

export function AdminLogsPage() {
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['admin', 'logs', page],
    queryFn: () =>
      api.get<LogsResponse>(`/admin/logs${queryString({ page, pageSize: 20 })}`),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Registros — Administración YUPPER" description="Auditoría de acciones administrativas." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Control"
          title="Registros de actividad"
          description="Auditoría de las acciones realizadas por administradores y usuarios del sistema."
        />

        {query.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((item) => (
              <Card key={item}>
                <CardBody>
                  <Skeleton className="h-12 w-full" />
                </CardBody>
              </Card>
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : !data?.logs.length ? (
          <EmptyState
            icon={<ScrollText className="size-6" />}
            title="Sin registros"
            description="Las acciones auditables aparecerán aquí."
          />
        ) : (
          <div className="space-y-2">
            {data.logs.map((log) => {
              const meta = prettyMeta(log.meta);
              return (
                <Card key={log.id}>
                  <CardBody className="py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="rounded-md bg-navy-50 px-2 py-1 text-xs font-semibold text-navy-700 dark:bg-white/10 dark:text-slate-200">
                          {humanAction(log.action)}
                        </span>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {entityLabels[log.entity] ?? `Registro · ${log.entity}`}
                          {log.entityId ? ` · ${log.entityId}` : ''}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400">{formatDate(log.createdAt, true)}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {log.actor
                        ? `${log.actor.firstName} ${log.actor.lastName} · ${log.actor.email}`
                        : 'Sistema / usuario eliminado'}
                      {log.ip ? ` · IP ${log.ip}` : ''}
                    </p>
                    {meta && (
                      <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-slate-50 p-2 font-mono text-xs leading-5 text-slate-500 dark:bg-ink-900 dark:text-slate-400">
                        {meta}
                      </pre>
                    )}
                  </CardBody>
                </Card>
              );
            })}
          </div>
        )}

        {data && data.meta.total > 0 && (
          <Pagination page={data.meta.page} pages={data.meta.pages} total={data.meta.total} onPageChange={setPage} />
        )}
      </div>
    </>
  );
}
