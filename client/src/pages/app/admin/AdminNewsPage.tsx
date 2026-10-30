import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Newspaper, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/context/ToastContext';
import { api, ApiError, queryString } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { NewsPost } from '@/lib/types';

interface NewsForm {
  id?: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  status: 'DRAFT' | 'PUBLISHED';
}

const emptyForm: NewsForm = {
  title: '',
  excerpt: '',
  body: '',
  category: 'Novedades',
  status: 'DRAFT',
};

export function AdminNewsPage() {
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<NewsForm>(emptyForm);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<NewsPost | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'news', page],
    queryFn: () =>
      api.get<{ posts: NewsPost[]; meta: { page: number; pageSize: number; total: number; pages: number } }>(
        `/admin/news${queryString({ page, pageSize: 10 })}`,
      ),
  });

  const save = useMutation({
    mutationFn: () => {
      const payload = {
        title: form.title,
        excerpt: form.excerpt,
        body: form.body,
        category: form.category,
        status: form.status,
      };
      return form.id ? api.patch(`/admin/news/${form.id}`, payload) : api.post('/admin/news', payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'news'] });
      await queryClient.invalidateQueries({ queryKey: ['public', 'news'] });
      setOpen(false);
      show({ title: form.id ? 'Publicación actualizada' : 'Publicación creada', tone: 'success' });
    },
    onError: (mutationError) =>
      setError(mutationError instanceof ApiError ? mutationError.message : 'No fue posible guardar la publicación.'),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/news/${id}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'news'] });
      await queryClient.invalidateQueries({ queryKey: ['public', 'news'] });
      setDeleteTarget(null);
      show({ title: 'Publicación eliminada', tone: 'success' });
    },
    onError: () => show({ title: 'No fue posible eliminar la publicación', tone: 'error' }),
  });

  const openCreate = () => {
    setForm(emptyForm);
    setError('');
    setOpen(true);
  };

  const openEdit = (post: NewsPost) => {
    setForm({
      id: post.id,
      title: post.title,
      excerpt: post.excerpt,
      body: post.body ?? '',
      category: post.category,
      status: post.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
    });
    setError('');
    setOpen(true);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (form.title.trim().length < 3) return setError('Ingresa un título.');
    if (form.excerpt.trim().length < 10) return setError('Ingresa un resumen de al menos 10 caracteres.');
    if (form.body.trim().length < 20) return setError('El contenido debe tener al menos 20 caracteres.');
    save.mutate();
  };

  const data = query.data;

  return (
    <>
      <Seo title="Novedades — Administración YUPPER" description="Gestiona noticias y novedades." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Contenido"
          title="Novedades"
          description="Redacta, publica y archiva las noticias que aparecen en el sitio."
          actions={
            <Button onClick={openCreate} leftIcon={<Plus className="size-4" />}>
              Nueva publicación
            </Button>
          }
        />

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
        ) : !data?.posts.length ? (
          <EmptyState
            icon={<Newspaper className="size-6" />}
            title="No hay publicaciones"
            description="Crea la primera novedad para mostrarla en el sitio."
            action={<Button onClick={openCreate}>Crear publicación</Button>}
          />
        ) : (
          <div className="space-y-3">
            {data.posts.map((post) => (
              <Card key={post.id}>
                <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-bold text-navy-900 dark:text-white">{post.title}</h2>
                      <StatusBadge status={post.status ?? 'DRAFT'} />
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        {post.category}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{post.excerpt}</p>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {post.author ? `${post.author.firstName} ${post.author.lastName}` : 'Equipo YUPPER'} ·{' '}
                      {post.publishedAt ? `Publicada ${formatDate(post.publishedAt)}` : `Creada ${formatDate(post.createdAt)}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(post)}
                      leftIcon={<Pencil className="size-3.5" />}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(post)}
                      aria-label={`Eliminar ${post.title}`}
                      className="text-coral-600 hover:bg-coral-50 dark:text-coral-400 dark:hover:bg-coral-500/10"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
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

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={form.id ? 'Editar publicación' : 'Nueva publicación'}
        description="El contenido publicado es visible en la sección de novedades del sitio."
        size="xl"
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          {error && (
            <p className="rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
              {error}
            </p>
          )}
          <Input
            label="Título"
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            required
          />
          <Textarea
            label="Resumen"
            value={form.excerpt}
            onChange={(event) => setForm((current) => ({ ...current, excerpt: event.target.value }))}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Categoría"
              value={form.category}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
            />
            <Select
              label="Estado"
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({ ...current, status: event.target.value as NewsForm['status'] }))
              }
            >
              <option value="DRAFT">Borrador</option>
              <option value="PUBLISHED">Publicado</option>
            </Select>
          </div>
          <Textarea
            label="Contenido"
            value={form.body}
            onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
            className="min-h-64"
            hint="Separa párrafos con una línea en blanco."
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={save.isPending}>
              {form.id ? 'Guardar cambios' : 'Crear publicación'}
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
        title="Eliminar publicación"
        description={`¿Confirmas que deseas eliminar “${deleteTarget?.title ?? ''}”? Esta acción no se puede deshacer.`}
        confirmLabel="Sí, eliminar"
      />
    </>
  );
}
