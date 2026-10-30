import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Clock, Search, Store, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { ConfirmDialog } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/context/ToastContext';
import { useDebounce } from '@/hooks/useDebounce';
import { api, ApiError, queryString } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { MerchantSummary } from '@/lib/types';

interface MerchantsResponse {
  merchants: MerchantSummary[];
  meta: { page: number; pageSize: number; total: number; pages: number };
}

type MerchantStatus = 'PENDING' | 'APPROVED' | 'SUSPENDED';

export function AdminMerchantsPage() {
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState<{ merchant: MerchantSummary; status: MerchantStatus } | null>(null);
  const debouncedSearch = useDebounce(search, 350);

  const query = useQuery({
    queryKey: ['admin', 'merchants', { page, search: debouncedSearch, status }],
    queryFn: () =>
      api.get<MerchantsResponse>(
        `/admin/merchants${queryString({ page, pageSize: 10, search: debouncedSearch, status })}`,
      ),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, next }: { id: string; next: MerchantStatus }) =>
      api.patch(`/admin/merchants/${id}`, { status: next }),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'merchants'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      setConfirmTarget(null);
      show({
        title:
          variables.next === 'APPROVED'
            ? 'Comercio aprobado'
            : variables.next === 'SUSPENDED'
              ? 'Comercio suspendido'
              : 'Comercio marcado como pendiente',
        tone: variables.next === 'SUSPENDED' ? 'warning' : 'success',
      });
    },
    onError: (error) =>
      show({
        title: 'No fue posible actualizar el comercio',
        description: error instanceof ApiError ? error.message : undefined,
        tone: 'error',
      }),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Comercios — Administración YUPPER" description="Aprueba y supervisa comercios." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Administración"
          title="Comercios"
          description="Aprueba, suspende o devuelve a revisión los comercios registrados."
        />

        <Card>
          <CardBody className="grid gap-3 sm:grid-cols-[1fr_200px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Buscar por nombre o categoría…"
                aria-label="Buscar comercios"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-navy-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-coral-400 focus:ring-4 focus:ring-coral-500/10 dark:border-white/10 dark:bg-ink-800 dark:text-white"
              />
            </div>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              aria-label="Filtrar por estado"
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-navy-950 outline-none focus:border-coral-400 dark:border-white/10 dark:bg-ink-800 dark:text-white"
            >
              <option value="">Todos los estados</option>
              <option value="PENDING">Pendientes</option>
              <option value="APPROVED">Aprobados</option>
              <option value="SUSPENDED">Suspendidos</option>
            </select>
          </CardBody>
        </Card>

        {query.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <Card key={item}>
                <CardBody>
                  <Skeleton className="h-16 w-full" />
                </CardBody>
              </Card>
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : !data?.merchants.length ? (
          <EmptyState
            icon={<Store className="size-6" />}
            title="No encontramos comercios"
            description="Ajusta los filtros o busca con otro término."
          />
        ) : (
          <div className="space-y-3">
            {data.merchants.map((merchant) => (
              <Card key={merchant.id}>
                <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-navy-900 text-white dark:bg-white dark:text-navy-900">
                    {merchant.logoUrl ? (
                      <img src={merchant.logoUrl} alt="" className="size-full object-cover" />
                    ) : (
                      <Store className="size-5" aria-hidden />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">{merchant.name}</h2>
                      <StatusBadge status={merchant.status ?? 'PENDING'} />
                      <Badge tone={merchant.isOpen ? 'success' : 'neutral'} dot>
                        {merchant.isOpen ? 'Abierto' : 'Cerrado'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {merchant.category} · {merchant._count?.products ?? 0} productos ·{' '}
                      {merchant._count?.requests ?? 0} solicitudes
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Propietario: {merchant.owner ? `${merchant.owner.firstName} ${merchant.owner.lastName}` : '—'}
                      {merchant.owner?.email ? ` · ${merchant.owner.email}` : ''} · Registro {formatDate(merchant.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {merchant.status !== 'APPROVED' && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus.mutate({ id: merchant.id, next: 'APPROVED' })}
                        loading={updateStatus.isPending && updateStatus.variables?.id === merchant.id && updateStatus.variables.next === 'APPROVED'}
                        leftIcon={<Check className="size-4" />}
                      >
                        Aprobar
                      </Button>
                    )}
                    {merchant.status !== 'PENDING' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus.mutate({ id: merchant.id, next: 'PENDING' })}
                        loading={updateStatus.isPending && updateStatus.variables?.id === merchant.id && updateStatus.variables.next === 'PENDING'}
                        leftIcon={<Clock className="size-4" />}
                      >
                        Revisar
                      </Button>
                    )}
                    {merchant.status !== 'SUSPENDED' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmTarget({ merchant, status: 'SUSPENDED' })}
                        leftIcon={<XCircle className="size-4" />}
                        className="text-coral-600 hover:bg-coral-50 dark:text-coral-400 dark:hover:bg-coral-500/10"
                      >
                        Suspender
                      </Button>
                    )}
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}

        {data && data.meta.total > 0 && (
          <Pagination page={data.meta.page} pages={data.meta.pages} total={data.meta.total} onPageChange={setPage} />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() =>
          confirmTarget &&
          updateStatus.mutate({ id: confirmTarget.merchant.id, next: confirmTarget.status })
        }
        loading={updateStatus.isPending}
        danger
        title="Suspender comercio"
        description={`¿Confirmas que deseas suspender “${confirmTarget?.merchant.name ?? ''}”? El comercio dejará de ser visible para los clientes.`}
        confirmLabel="Sí, suspender"
      />
    </>
  );
}
