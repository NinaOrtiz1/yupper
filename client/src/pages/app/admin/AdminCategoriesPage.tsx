import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Input, Textarea } from '@/components/ui/Field';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/context/ToastContext';
import { api, ApiError } from '@/lib/api';
import type { Category } from '@/lib/types';

interface CategoryForm {
  id?: string;
  name: string;
  description: string;
  icon: string;
  active: boolean;
}

const emptyForm: CategoryForm = { name: '', description: '', icon: '', active: true };

export function AdminCategoriesPage() {
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get<{ categories: Category[] }>('/admin/categories'),
  });

  const save = useMutation({
    mutationFn: () => {
      const payload = {
        name: form.name,
        description: form.description,
        icon: form.icon,
        active: form.active,
      };
      return form.id ? api.patch(`/admin/categories/${form.id}`, payload) : api.post('/admin/categories', payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      await queryClient.invalidateQueries({ queryKey: ['public', 'categories'] });
      setOpen(false);
      show({ title: form.id ? 'Categoría actualizada' : 'Categoría creada', tone: 'success' });
    },
    onError: (mutationError) =>
      setError(mutationError instanceof ApiError ? mutationError.message : 'No fue posible guardar la categoría.'),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/categories/${id}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      await queryClient.invalidateQueries({ queryKey: ['public', 'categories'] });
      setDeleteTarget(null);
      show({ title: 'Categoría eliminada', tone: 'success' });
    },
    onError: (mutationError) =>
      show({
        title: 'No fue posible eliminar la categoría',
        description:
          mutationError instanceof ApiError
            ? mutationError.message
            : 'Puede tener productos asociados.',
        tone: 'error',
      }),
  });

  const openCreate = () => {
    setForm(emptyForm);
    setError('');
    setOpen(true);
  };

  const openEdit = (category: Category) => {
    setForm({
      id: category.id,
      name: category.name,
      description: category.description ?? '',
      icon: category.icon ?? '',
      active: category.active,
    });
    setError('');
    setOpen(true);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (form.name.trim().length < 2) {
      setError('Ingresa el nombre de la categoría.');
      return;
    }
    save.mutate();
  };

  const categories = query.data?.categories ?? [];

  return (
    <>
      <Seo title="Categorías — Administración YUPPER" description="Gestiona categorías de productos." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Contenido"
          title="Categorías"
          description="Organiza los productos de los comercios en categorías reutilizables."
          actions={
            <Button onClick={openCreate} leftIcon={<Plus className="size-4" />}>
              Nueva categoría
            </Button>
          }
        />

        {query.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <Card key={item}>
                <CardBody>
                  <Skeleton className="h-12 w-full" />
                </CardBody>
              </Card>
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : !categories.length ? (
          <EmptyState
            icon={<Tags className="size-6" />}
            title="No hay categorías"
            description="Crea categorías para que los comercios clasifiquen sus productos."
            action={<Button onClick={openCreate}>Crear categoría</Button>}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => (
              <Card key={category.id}>
                <CardBody>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">{category.name}</h2>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">{category.slug}</p>
                    </div>
                    <Badge tone={category.active ? 'success' : 'neutral'} dot>
                      {category.active ? 'Activa' : 'Inactiva'}
                    </Badge>
                  </div>
                  <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {category.description ?? 'Sin descripción.'}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
                    <span className="text-[11px] text-slate-400">{category._count?.products ?? 0} productos</span>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(category)}
                        leftIcon={<Pencil className="size-3.5" />}
                      >
                        Editar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(category)}
                        aria-label={`Eliminar ${category.name}`}
                        className="text-coral-600 hover:bg-coral-50 dark:text-coral-400 dark:hover:bg-coral-500/10"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={form.id ? 'Editar categoría' : 'Nueva categoría'}
        description="Las categorías activas están disponibles para los comercios."
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          {error && (
            <p className="rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
              {error}
            </p>
          )}
          <Input
            label="Nombre"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            required
          />
          <Textarea
            label="Descripción"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
          <Input
            label="Icono"
            value={form.icon}
            onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))}
            placeholder="Nombre de icono Lucide"
          />
          <div className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
            <Toggle
              checked={form.active}
              onChange={(checked) => setForm((current) => ({ ...current, active: checked }))}
              label="Categoría activa"
              description="Las categorías inactivas no aparecen en los formularios."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={save.isPending}>
              {form.id ? 'Guardar cambios' : 'Crear categoría'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && remove.mutate(deleteTarget.id)}
        loading={remove.isPending}
        danger
        title="Eliminar categoría"
        description={`¿Confirmas que deseas eliminar “${deleteTarget?.name ?? ''}”? No se puede deshacer.`}
        confirmLabel="Sí, eliminar"
      />
    </>
  );
}
