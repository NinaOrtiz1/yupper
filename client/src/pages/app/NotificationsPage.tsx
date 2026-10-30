import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Info,
  TriangleAlert,
  XCircle,
  ChevronRight,
} from 'lucide-react';
import { clsx } from 'clsx';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Pagination } from '@/components/ui/Pagination';
import { Tabs } from '@/components/ui/Tabs';
import { useToast } from '@/context/ToastContext';
import { api, queryString } from '@/lib/api';
import { formatRelative } from '@/lib/format';
import type { Notification } from '@/lib/types';

const toneByType: Record<string, string> = {
  SUCCESS: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
  WARNING: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
  ERROR: 'bg-coral-50 text-coral-600 dark:bg-coral-500/10 dark:text-coral-300',
  INFO: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300',
};

function NotificationIcon({ type }: { type: string }) {
  const Icon =
    type === 'SUCCESS' ? CheckCircle2 : type === 'WARNING' ? TriangleAlert : type === 'ERROR' ? XCircle : Info;
  return (
    <span className={clsx('grid size-9 shrink-0 place-items-center rounded-xl', toneByType[type] ?? toneByType.INFO)}>
      <Icon className="size-4" aria-hidden />
    </span>
  );
}

export function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const { show } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['notifications', 'page', page, filter],
    queryFn: () =>
      api.get<{
        notifications: Notification[];
        unread: number;
        meta: { page: number; pageSize: number; total: number };
      }>(`/account/notifications${queryString({ page, pageSize: 12, unread: filter === 'unread' ? 'true' : undefined })}`),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['notifications'] });

  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/account/notifications/${id}/read`),
    onSuccess: invalidate,
  });

  const markAll = useMutation({
    mutationFn: () => api.post('/account/notifications/read-all'),
    onSuccess: async () => {
      await invalidate();
      show({ title: 'Notificaciones marcadas como leídas', tone: 'success' });
    },
  });

  const openNotification = async (notification: Notification) => {
    if (!notification.read) {
      try {
        await markRead.mutateAsync(notification.id);
      } catch {
        // The navigation still works even if the read receipt fails.
      }
    }
    if (notification.link) navigate(notification.link);
  };

  const data = query.data;
  const unread = data?.unread ?? 0;

  return (
    <>
      <Seo title="Notificaciones — YUPPER" description="Revisa las novedades de tu cuenta." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Centro de actividad"
          title="Notificaciones"
          description="Cambios de estado, mensajes del sistema y avisos relacionados con tu cuenta."
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAll.mutate()}
              loading={markAll.isPending}
              disabled={unread === 0}
              leftIcon={<CheckCheck className="size-4" />}
            >
              Marcar todas como leídas
            </Button>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            ariaLabel="Filtrar notificaciones"
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(1);
            }}
            items={[
              { value: 'all', label: 'Todas' },
              { value: 'unread', label: 'Sin leer', count: unread },
            ]}
          />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {unread > 0 ? `${unread} sin leer` : 'Todo al día'}
          </p>
        </div>

        {query.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-ink-800"
              >
                <div className="flex gap-3">
                  <Skeleton className="size-9 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : !data?.notifications.length ? (
          <EmptyState
            icon={<Bell className="size-6" />}
            title={filter === 'unread' ? 'No tienes notificaciones sin leer' : 'Aún no hay notificaciones'}
            description="Los avisos sobre solicitudes, cuentas y actividad aparecerán aquí."
          />
        ) : (
          <div className="space-y-3">
            {data.notifications.map((notification) => (
              <article
                key={notification.id}
                className={clsx(
                  'rounded-2xl border bg-white p-4 transition dark:bg-ink-800/80',
                  notification.read
                    ? 'border-slate-200/80 dark:border-white/10'
                    : 'border-coral-200/80 bg-coral-50/20 dark:border-coral-500/25 dark:bg-coral-500/5',
                )}
              >
                <div className="flex items-start gap-3">
                  <NotificationIcon type={notification.type} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-navy-900 dark:text-white">{notification.title}</h2>
                      {!notification.read && (
                        <span className="size-2 rounded-full bg-coral-500" aria-label="Sin leer" />
                      )}
                    </div>
                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{notification.body}</p>
                    <p className="mt-2 text-[11px] text-slate-400">{formatRelative(notification.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {!notification.read && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markRead.mutate(notification.id)}
                        aria-label="Marcar como leída"
                      >
                        <CheckCheck className="size-4" aria-hidden />
                      </Button>
                    )}
                    {notification.link && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void openNotification(notification)}
                        aria-label="Abrir notificación"
                      >
                        <ChevronRight className="size-4" aria-hidden />
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {data && data.meta.total > 0 && (
          <Pagination page={data.meta.page} pages={Math.ceil(data.meta.total / data.meta.pageSize)} total={data.meta.total} onPageChange={setPage} />
        )}
      </div>
    </>
  );
}
