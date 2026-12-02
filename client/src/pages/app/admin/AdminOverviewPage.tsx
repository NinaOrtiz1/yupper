import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Mail,
  MessageSquare,
  Newspaper,
  Package,
  ShieldCheck,
  Store,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { RequestCard } from '@/components/dashboard/RequestCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { Seo } from '@/components/Seo';
import { buttonStyles } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { api } from '@/lib/api';
import { formatRelative, humanRole, statusLabel } from '@/lib/format';
import type { AdminStats, ServiceRequest } from '@/lib/types';

interface AdminOverview {
  stats: AdminStats;
  recentLogs: Array<{
    id: string;
    action: string;
    entity: string;
    createdAt: string;
    actor: { firstName: string; lastName: string; email: string } | null;
  }>;
  recentRequests: ServiceRequest[];
}

const roleTone = ['bg-cyan-500', 'bg-coral-500', 'bg-gold-500', 'bg-navy-700'] as const;

function Distribution({
  title,
  values,
  labels,
}: {
  title: string;
  values: Record<string, number>;
  labels?: Record<string, string>;
}) {
  const entries = Object.entries(values).filter(([, value]) => value > 0);
  const total = entries.reduce((sum, [, value]) => sum + value, 0);
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-navy-900 dark:text-white">{title}</h3>
        <span className="text-[11px] text-slate-400">{total} total</span>
      </div>
      <div className="mt-3 space-y-2.5">
        {entries.length ? (
          entries.map(([key, value], index) => (
            <div key={key}>
              <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  {labels?.[key] ?? humanRole(key)}
                </span>
                <span className="text-slate-400">{value}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                <div
                  className={`h-full rounded-full ${roleTone[index % roleTone.length]}`}
                  style={{ width: `${total ? Math.max(4, (value / total) * 100) : 0}%` }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-slate-400">Sin datos registrados.</p>
        )}
      </div>
    </div>
  );
}

export function AdminOverviewPage() {
  const query = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api.get<AdminOverview>('/admin/stats'),
  });

  const data = query.data;
  const stats = data?.stats;
  const totalUsers = stats ? Object.values(stats.usersByRole).reduce((sum, value) => sum + value, 0) : undefined;
  const totalMerchants = stats
    ? Object.values(stats.merchantsByStatus).reduce((sum, value) => sum + value, 0)
    : undefined;
  const activeRequests = stats
    ? Object.entries(stats.requestsByStatus)
        .filter(([status]) => !['COMPLETED', 'CANCELLED'].includes(status))
        .reduce((sum, [, value]) => sum + value, 0)
    : undefined;

  return (
    <>
      <Seo title="Administración — YUPPER" description="Panel administrativo de YUPPER." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Administración"
          title="Resumen general"
          description="Supervisa usuarios, comercios, solicitudes y contenido de la plataforma."
          actions={
            <>
              <Link to="/admin/comercios" className={buttonStyles({ variant: 'primary', size: 'md' })}>
                Revisar comercios
              </Link>
              <Link to="/admin/contenido" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                Gestionar contenido
              </Link>
            </>
          }
        />

        {query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
              <StatCard label="Usuarios" value={totalUsers ?? '—'} icon={Users} tone="navy" />
              <StatCard label="Comercios" value={totalMerchants ?? '—'} icon={Store} tone="cyan" />
              <StatCard label="Solicitudes activas" value={activeRequests ?? '—'} icon={ClipboardList} tone="coral" />
              <StatCard label="Productos" value={stats?.products ?? '—'} icon={Package} tone="emerald" />
              <StatCard label="Contactos nuevos" value={stats?.newContacts ?? '—'} icon={Mail} tone="amber" />
              <StatCard label="Noticias publicadas" value={stats?.publishedNews ?? '—'} icon={Newspaper} tone="slate" />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1fr_1fr_1.1fr]">
              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">Usuarios por rol</h2>
                  <Users className="size-4 text-slate-400" aria-hidden />
                </CardHeader>
                <CardBody>
                  <Distribution title="Distribución" values={stats?.usersByRole ?? {}} labels={{ ADMIN: 'Administrador' }} />
                </CardBody>
              </Card>
              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">Solicitudes</h2>
                  <ClipboardList className="size-4 text-slate-400" aria-hidden />
                </CardHeader>
                <CardBody>
                  <Distribution
                    title="Por estado"
                    values={stats?.requestsByStatus ?? {}}
                    labels={Object.fromEntries(
                      Object.keys(stats?.requestsByStatus ?? {}).map((status) => [status, statusLabel(status)]),
                    )}
                  />
                </CardBody>
              </Card>
              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">Comercios</h2>
                  <Store className="size-4 text-slate-400" aria-hidden />
                </CardHeader>
                <CardBody>
                  <Distribution
                    title="Por estado"
                    values={stats?.merchantsByStatus ?? {}}
                    labels={Object.fromEntries(
                      Object.keys(stats?.merchantsByStatus ?? {}).map((status) => [status, statusLabel(status)]),
                    )}
                  />
                </CardBody>
              </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
              <Card>
                <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[rgb(var(--theme-text-rgb))]">Solicitudes recientes</h2>
                  <Link
                    to="/admin/solicitudes"
                    className="inline-flex items-center gap-1 rounded-full border border-[rgb(var(--brand-yellow-rgb)/0.45)] bg-[rgb(var(--brand-yellow-rgb)/0.12)] px-3 py-1.5 text-xs font-bold text-[rgb(var(--brand-yellow-ink))] transition hover:border-[rgb(var(--brand-yellow-rgb))] hover:bg-[rgb(var(--brand-yellow-rgb)/0.2)] dark:text-[rgb(var(--brand-yellow-rgb))]"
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
                  ) : data?.recentRequests.length ? (
                    data.recentRequests.map((request) => (
                      <RequestCard key={request.id} request={request} showCustomer showDriver compact />
                    ))
                  ) : (
                    <div className="flex min-h-[180px] items-center justify-center rounded-2xl border border-dashed border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))]">
                      <p className="text-center text-base text-[rgb(var(--theme-muted-rgb))]">Sin solicitudes registradas.</p>
                    </div>
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[rgb(var(--theme-text-rgb))]">Actividad reciente</h2>
                  <Link
                    to="/admin/registros"
                    className="inline-flex items-center gap-1 rounded-full border border-[rgb(var(--theme-border-rgb))] bg-[rgb(var(--theme-raised-rgb))] px-3 py-1.5 text-xs font-bold text-[rgb(var(--theme-text-rgb))] transition hover:border-[rgb(var(--brand-yellow-rgb)/0.7)] hover:text-[rgb(var(--brand-yellow-ink))] dark:hover:text-[rgb(var(--brand-yellow-rgb))]"
                  >
                    Ver registros <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </CardHeader>
                <CardBody className="space-y-3">
                  {query.isLoading ? (
                    <>
                      <SkeletonCard />
                      <SkeletonCard />
                    </>
                  ) : data?.recentLogs.length ? (
                    data.recentLogs.map((log) => (
                      <div key={log.id} className="flex items-start gap-3">
                        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300">
                          <ShieldCheck className="size-3.5" aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-navy-900 dark:text-white">
                            {log.action} · {log.entity}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {log.actor ? `${log.actor.firstName} ${log.actor.lastName}` : 'Sistema'} ·{' '}
                            {formatRelative(log.createdAt)}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-slate-400">Sin actividad registrada.</p>
                  )}
                </CardBody>
              </Card>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/admin/usuarios" className={buttonStyles({ variant: 'subtle', size: 'sm', className: 'min-h-[48px] px-5 shadow-[0_16px_30px_-22px_rgba(0,0,0,0.8)]' })}>
                <Users className="size-4" aria-hidden /> Usuarios
              </Link>
              <Link to="/admin/contactos" className={buttonStyles({ variant: 'subtle', size: 'sm', className: 'min-h-[48px] px-5 shadow-[0_16px_30px_-22px_rgba(0,0,0,0.8)]' })}>
                <MessageSquare className="size-4" aria-hidden /> Contactos
              </Link>
              <Link to="/admin/novedades" className={buttonStyles({ variant: 'subtle', size: 'sm', className: 'min-h-[48px] px-5 shadow-[0_16px_30px_-22px_rgba(0,0,0,0.8)]' })}>
                <Newspaper className="size-4" aria-hidden /> Novedades
              </Link>
              <Link to="/admin/notificaciones" className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'min-h-[48px] px-5 shadow-[0_16px_30px_-22px_rgb(var(--brand-yellow-rgb)/0.7)]' })}>
                <CheckCircle2 className="size-4" aria-hidden /> Enviar notificación
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}
