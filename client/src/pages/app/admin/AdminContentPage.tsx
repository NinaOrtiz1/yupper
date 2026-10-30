import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileJson, Pencil, Plus, Save, Settings2, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import { useToast } from '@/context/ToastContext';
import { api, ApiError } from '@/lib/api';
import { formatDate, humanRole, statusLabel, statusTone } from '@/lib/format';
import type { ServiceFeature } from '@/lib/types';

interface ServiceForm {
  id?: string;
  name: string;
  shortDescription: string;
  description: string;
  icon: string;
  status: 'ACTIVE' | 'COMING_SOON' | 'IN_DEVELOPMENT' | 'DISABLED';
  sortOrder: string;
  features: string;
}

interface ContentRow {
  key: string;
  value: unknown;
  raw: string;
  updatedAt: string;
}

const emptyService: ServiceForm = {
  name: '',
  shortDescription: '',
  description: '',
  icon: '',
  status: 'ACTIVE',
  sortOrder: '0',
  features: '',
};

export function AdminContentPage() {
  const [tab, setTab] = useState('services');
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ServiceForm>(emptyService);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ServiceFeature | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [contentErrors, setContentErrors] = useState<Record<string, string>>({});

  const services = useQuery({
    queryKey: ['admin', 'services'],
    queryFn: () => api.get<{ services: ServiceFeature[] }>('/admin/services'),
    enabled: tab === 'services',
  });

  const content = useQuery({
    queryKey: ['admin', 'content'],
    queryFn: () => api.get<{ content: ContentRow[] }>('/admin/content'),
    enabled: tab === 'content',
  });

  useEffect(() => {
    if (!content.data) return;
    setDrafts(
      Object.fromEntries(
        content.data.content.map((row) => [row.key, JSON.stringify(row.value, null, 2)]),
      ),
    );
  }, [content.data]);

  const saveServiceRequest = useMutation({
    mutationFn: () => {
      const payload = {
        name: form.name,
        shortDescription: form.shortDescription,
        description: form.description,
        icon: form.icon || undefined,
        status: form.status,
        sortOrder: Number(form.sortOrder) || 0,
        features: form.features
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),
      };
      return form.id ? api.patch(`/admin/services/${form.id}`, payload) : api.post('/admin/services', payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'services'] });
      await queryClient.invalidateQueries({ queryKey: ['public', 'services'] });
      setFormOpen(false);
      show({ title: form.id ? 'Servicio actualizado' : 'Servicio creado', tone: 'success' });
    },
    onError: (error) =>
      setFormError(error instanceof ApiError ? error.message : 'No fue posible guardar el servicio.'),
  });

  const removeService = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/services/${id}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'services'] });
      await queryClient.invalidateQueries({ queryKey: ['public', 'services'] });
      setDeleteTarget(null);
      show({ title: 'Servicio eliminado', tone: 'success' });
    },
    onError: () => show({ title: 'No fue posible eliminar el servicio', tone: 'error' }),
  });

  const saveContent = useMutation({
    mutationFn: async (key: string) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(drafts[key] ?? 'null');
      } catch {
        throw new ApiError(422, 'El contenido debe ser JSON válido.');
      }
      return api.put(`/admin/content/${key}`, { value: parsed });
    },
    onSuccess: async (_data, key) => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'content'] });
      await queryClient.invalidateQueries({ queryKey: ['public', 'content'] });
      setContentErrors((current) => ({ ...current, [key]: '' }));
      show({ title: 'Contenido actualizado', tone: 'success' });
    },
    onError: (error, key) => {
      setContentErrors((current) => ({
        ...current,
        [key]: error instanceof ApiError ? error.message : 'No fue posible guardar el contenido.',
      }));
    },
  });

  const openCreate = () => {
    setForm(emptyService);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (service: ServiceFeature) => {
    const nextStatus: ServiceForm['status'] = ['ACTIVE', 'COMING_SOON', 'IN_DEVELOPMENT', 'DISABLED'].includes(
      service.status,
    )
      ? (service.status as ServiceForm['status'])
      : 'ACTIVE';

    setForm({
      id: service.id,
      name: service.name,
      shortDescription: service.shortDescription,
      description: service.description,
      icon: service.icon ?? '',
      status: nextStatus,
      sortOrder: String(service.sortOrder),
      features: service.features.join('\n'),
    });
    setFormError('');
    setFormOpen(true);
  };

  const submitService = (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    if (form.name.trim().length < 2) return setFormError('Ingresa el nombre del servicio.');
    if (form.shortDescription.trim().length < 5) return setFormError('Ingresa una descripción corta.');
    if (form.description.trim().length < 10) return setFormError('Ingresa una descripción completa.');
    saveServiceRequest.mutate();
  };

  const serviceList = services.data?.services ?? [];
  const contentRows = content.data?.content ?? [];

  return (
    <>
      <Seo title="Contenido — Administración YUPPER" description="Gestiona servicios y contenido público." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Administración"
          title="Servicios y sitio"
          description="Edita los servicios publicados y los bloques de contenido institucional del sitio web."
          actions={
            tab === 'services' ? (
              <Button onClick={openCreate} leftIcon={<Plus className="size-4" />}>
                Nuevo servicio
              </Button>
            ) : undefined
          }
        />

        <Tabs
          ariaLabel="Sección de contenido"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'services', label: 'Servicios' },
            { value: 'content', label: 'Contenido del sitio' },
          ]}
        />

        {tab === 'services' ? (
          services.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <Card key={item}>
                  <CardBody>
                    <Skeleton className="h-16 w-full" />
                  </CardBody>
                </Card>
              ))}
            </div>
          ) : services.isError ? (
            <ErrorState onRetry={() => void services.refetch()} />
          ) : !serviceList.length ? (
            <EmptyState
              icon={<Settings2 className="size-6" />}
              title="No hay servicios registrados"
              description="Crea el primer servicio que se mostrará en el sitio público."
              action={<Button onClick={openCreate}>Crear servicio</Button>}
            />
          ) : (
            <div className="space-y-3">
              {serviceList.map((service) => (
                <Card key={service.id}>
                  <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">{service.name}</h2>
                        <Badge tone={statusTone(service.status)}>{statusLabel(service.status)}</Badge>
                        <span className="text-[10px] text-slate-400">Orden {service.sortOrder}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{service.shortDescription}</p>
                      <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-400">{service.description}</p>
                      {service.roles?.length ? (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {service.roles.map((role) => (
                            <span
                              key={role}
                              className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                            >
                              {humanRole(role)}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      {service.features.length > 0 && (
                        <p className="mt-2 text-[11px] text-slate-400">{service.features.length} características</p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(service)}
                        leftIcon={<Pencil className="size-3.5" />}
                      >
                        Editar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(service)}
                        aria-label={`Eliminar ${service.name}`}
                        className="text-coral-600 hover:bg-coral-50 dark:text-coral-400 dark:hover:bg-coral-500/10"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          )
        ) : content.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <Card key={item}>
                <CardBody>
                  <Skeleton className="h-24 w-full" />
                </CardBody>
              </Card>
            ))}
          </div>
        ) : content.isError ? (
          <ErrorState onRetry={() => void content.refetch()} />
        ) : !contentRows.length ? (
          <EmptyState
            icon={<FileJson className="size-6" />}
            title="Sin bloques de contenido"
            description="Ejecuta el seed para cargar el contenido inicial del sitio."
          />
        ) : (
          <div className="space-y-4">
            {contentRows.map((row) => (
              <Card key={row.key}>
                <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-mono text-sm font-bold text-navy-900 dark:text-white">{row.key}</h2>
                    <p className="mt-1 text-[11px] text-slate-400">Actualizado {formatDate(row.updatedAt, true)}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => saveContent.mutate(row.key)}
                    loading={saveContent.isPending && saveContent.variables === row.key}
                    leftIcon={<Save className="size-3.5" />}
                  >
                    Guardar
                  </Button>
                </CardHeader>
                <CardBody>
                  {contentErrors[row.key] && (
                    <p className="mb-2 rounded-lg bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
                      {contentErrors[row.key]}
                    </p>
                  )}
                  <textarea
                    value={drafts[row.key] ?? ''}
                    onChange={(event) =>
                      setDrafts((current) => ({ ...current, [row.key]: event.target.value }))
                    }
                    rows={Math.min(18, Math.max(6, (drafts[row.key] ?? '').split('\n').length + 1))}
                    spellCheck={false}
                    aria-label={`Contenido JSON de ${row.key}`}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-5 text-navy-950 outline-none focus:border-coral-400 focus:ring-4 focus:ring-coral-500/10 dark:border-white/10 dark:bg-ink-900 dark:text-slate-200"
                  />
                  <p className="mt-2 text-[11px] text-slate-400">
                    Edita el JSON con cuidado. Un formato inválido impedirá guardar los cambios.
                  </p>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? 'Editar servicio' : 'Nuevo servicio'}
        description="Los cambios se reflejan en la página pública de servicios."
        size="lg"
      >
        <form onSubmit={submitService} className="space-y-4" noValidate>
          {formError && (
            <p className="rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
              {formError}
            </p>
          )}
          <Input
            label="Nombre"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            required
          />
          <Input
            label="Descripción corta"
            value={form.shortDescription}
            onChange={(event) => setForm((current) => ({ ...current, shortDescription: event.target.value }))}
            required
          />
          <Textarea
            label="Descripción completa"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            required
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Icono"
              value={form.icon}
              onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))}
              placeholder="Ej. Utensils"
              hint="Nombre de icono Lucide."
            />
            <Select
              label="Estado"
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({ ...current, status: event.target.value as ServiceForm['status'] }))
              }
            >
              <option value="ACTIVE">Activo</option>
              <option value="COMING_SOON">Próximamente</option>
              <option value="IN_DEVELOPMENT">En desarrollo</option>
              <option value="DISABLED">Deshabilitado</option>
            </Select>
            <Input
              label="Orden"
              type="number"
              min="0"
              max="999"
              value={form.sortOrder}
              onChange={(event) => setForm((current) => ({ ...current, sortOrder: event.target.value }))}
            />
          </div>
          <Textarea
            label="Características"
            value={form.features}
            onChange={(event) => setForm((current) => ({ ...current, features: event.target.value }))}
            placeholder={'Una por línea\nSeguimiento en tiempo real\nNotificaciones'}
            hint="Una característica por línea."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={saveServiceRequest.isPending}>
              {form.id ? 'Guardar cambios' : 'Crear servicio'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && removeService.mutate(deleteTarget.id)}
        loading={removeService.isPending}
        danger
        title="Eliminar servicio"
        description={`¿Confirmas que deseas eliminar “${deleteTarget?.name ?? ''}”? También se quitará del sitio público.`}
        confirmLabel="Sí, eliminar"
      />
    </>
  );
}
