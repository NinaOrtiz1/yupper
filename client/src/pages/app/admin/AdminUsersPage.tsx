import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Search, Users } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Select } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/context/ToastContext';
import { useDebounce } from '@/hooks/useDebounce';
import { api, ApiError, queryString } from '@/lib/api';
import { formatDate, humanRole } from '@/lib/format';
import type { Role, User } from '@/lib/types';

interface UsersResponse {
  users: User[];
  meta: { page: number; pageSize: number; total: number; pages: number };
}

const roles: Role[] = ['CUSTOMER', 'DRIVER', 'MERCHANT', 'EDITOR', 'ADMIN'];
const statuses = ['ACTIVE', 'PENDING', 'SUSPENDED'];

export function AdminUsersPage() {
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<User | null>(null);
  const [form, setForm] = useState<{ role: Role; status: string }>({ role: 'CUSTOMER', status: 'ACTIVE' });
  const [error, setError] = useState('');
  const debouncedSearch = useDebounce(search, 350);

  const query = useQuery({
    queryKey: ['admin', 'users', { page, search: debouncedSearch, role, status }],
    queryFn: () =>
      api.get<UsersResponse>(
        `/admin/users${queryString({ page, pageSize: 12, search: debouncedSearch, role, status })}`,
      ),
  });

  const updateUser = useMutation({
    mutationFn: () => api.patch(`/admin/users/${target?.id}`, form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      setTarget(null);
      show({ title: 'Usuario actualizado', tone: 'success' });
    },
    onError: (mutationError) =>
      setError(mutationError instanceof ApiError ? mutationError.message : 'No fue posible actualizar el usuario.'),
  });

  const openEdit = (user: User) => {
    setTarget(user);
    setForm({ role: user.role, status: user.status });
    setError('');
  };

  const data = query.data;

  return (
    <>
      <Seo title="Usuarios — Administración YUPPER" description="Gestiona usuarios de la plataforma." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Administración"
          title="Usuarios"
          description="Consulta cuentas, roles y estados. Los cambios de rol o suspensión invalidan la sesión del usuario."
        />

        <Card>
          <CardBody className="grid gap-3 sm:grid-cols-[1fr_180px_180px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Buscar por nombre o correo…"
                aria-label="Buscar usuarios"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-navy-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-coral-400 focus:ring-4 focus:ring-coral-500/10 dark:border-white/10 dark:bg-ink-800 dark:text-white"
              />
            </div>
            <select
              value={role}
              onChange={(event) => {
                setRole(event.target.value);
                setPage(1);
              }}
              aria-label="Filtrar por rol"
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-navy-950 outline-none focus:border-coral-400 dark:border-white/10 dark:bg-ink-800 dark:text-white"
            >
              <option value="">Todos los roles</option>
              {roles.map((item) => (
                <option key={item} value={item}>
                  {humanRole(item)}
                </option>
              ))}
            </select>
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
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </CardBody>
        </Card>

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
            ) : !data?.users.length ? (
              <EmptyState
                className="m-5 border-0 bg-transparent"
                icon={<Users className="size-6" />}
                title="No encontramos usuarios"
                description="Ajusta los filtros o busca con otro término."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] uppercase tracking-wide text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-3 font-bold">Usuario</th>
                      <th className="px-4 py-3 font-bold">Rol</th>
                      <th className="px-4 py-3 font-bold">Estado</th>
                      <th className="px-4 py-3 font-bold">Comercio</th>
                      <th className="px-4 py-3 font-bold">Registro</th>
                      <th className="px-4 py-3 text-right font-bold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {data.users.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.03]">
                        <td className="px-5 py-3">
                          <p className="font-semibold text-navy-900 dark:text-white">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-slate-400">{user.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone="info">{humanRole(user.role)}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={user.status} />
                        </td>
                        <td className="px-4 py-3">
                          {user.merchant ? (
                            <div>
                              <p className="text-xs font-semibold text-navy-900 dark:text-white">{user.merchant.name}</p>
                              <StatusBadge status={user.merchant.status ?? 'PENDING'} />
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(user)}
                            leftIcon={<Pencil className="size-3.5" />}
                          >
                            Editar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>

        {data && data.meta.total > 0 && (
          <Pagination page={data.meta.page} pages={data.meta.pages} total={data.meta.total} onPageChange={setPage} />
        )}
      </div>

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Editar usuario"
        description={target ? `${target.firstName} ${target.lastName} · ${target.email}` : undefined}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setError('');
            updateUser.mutate();
          }}
          className="space-y-4"
        >
          {error && (
            <p className="rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
              {error}
            </p>
          )}
          <Select
            label="Rol"
            value={form.role}
            onChange={(event) => setForm((current) => ({ ...current, role: event.target.value as Role }))}
          >
            {roles.map((item) => (
              <option key={item} value={item}>
                {humanRole(item)}
              </option>
            ))}
          </Select>
          <Select
            label="Estado"
            value={form.status}
            onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <p className="text-[11px] leading-5 text-slate-400">
            No puedes cambiar tu propio rol ni suspender tu propia cuenta. Siempre debe quedar al menos un
            administrador activo.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setTarget(null)}>
              Cancelar
            </Button>
            <Button type="submit" loading={updateUser.isPending}>
              Guardar cambios
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
