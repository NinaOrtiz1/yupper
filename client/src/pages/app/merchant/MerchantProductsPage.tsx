import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Camera,
  ImageOff,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Toggle } from '@/components/ui/Toggle';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/context/ToastContext';
import { api, ApiError, queryString } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import type { Category, MerchantSummary, Product } from '@/lib/types';

interface ProductFormState {
  id?: string;
  name: string;
  description: string;
  price: string;
  categoryId: string;
  imageUrl: string;
  available: boolean;
}

const emptyForm: ProductFormState = {
  name: '',
  description: '',
  price: '',
  categoryId: '',
  imageUrl: '',
  available: true,
};

export function MerchantProductsPage() {
  const { show } = useToast();
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [formError, setFormError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const debouncedSearch = useDebounce(search, 350);

  const profile = useQuery({
    queryKey: ['merchant', 'profile'],
    queryFn: () => api.get<{ merchant: MerchantSummary }>('/merchant/profile'),
  });

  const categories = useQuery({
    queryKey: ['merchant', 'categories'],
    queryFn: () => api.get<{ categories: Category[] }>('/merchant/categories'),
    staleTime: 5 * 60_000,
  });

  const products = useQuery({
    queryKey: ['merchant', 'products', { page, search: debouncedSearch }],
    queryFn: () =>
      api.get<{ products: Product[]; meta: { page: number; pageSize: number; total: number; pages: number } }>(
        `/merchant/products${queryString({ page, pageSize: 9, search: debouncedSearch })}`,
      ),
  });

  const approved = profile.data?.merchant.status === 'APPROVED';

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['merchant'] });
  };

  const saveProduct = useMutation({
    mutationFn: () => {
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        categoryId: form.categoryId || undefined,
        imageUrl: form.imageUrl || undefined,
        available: form.available,
      };
      return form.id
        ? api.patch(`/merchant/products/${form.id}`, payload)
        : api.post('/merchant/products', payload);
    },
    onSuccess: async () => {
      await invalidate();
      setFormOpen(false);
      show({ title: form.id ? 'Producto actualizado' : 'Producto creado', tone: 'success' });
    },
    onError: (error) =>
      setFormError(error instanceof ApiError ? error.message : 'No fue posible guardar el producto.'),
  });

  const toggleAvailability = useMutation({
    mutationFn: (product: Product) =>
      api.patch(`/merchant/products/${product.id}`, { available: !product.available }),
    onSuccess: async () => {
      await invalidate();
      show({ title: 'Disponibilidad actualizada', tone: 'success' });
    },
    onError: (error) =>
      show({
        title: 'No fue posible actualizar el producto',
        description: error instanceof ApiError ? error.message : undefined,
        tone: 'error',
      }),
  });

  const removeProduct = useMutation({
    mutationFn: (id: string) => api.delete(`/merchant/products/${id}`),
    onSuccess: async () => {
      await invalidate();
      setDeleteTarget(null);
      show({ title: 'Producto eliminado', tone: 'success' });
    },
    onError: () => show({ title: 'No fue posible eliminar el producto', tone: 'error' }),
  });

  const openCreate = () => {
    setForm(emptyForm);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setForm({
      id: product.id,
      name: product.name,
      description: product.description ?? '',
      price: String(product.price),
      categoryId: product.categoryId ?? product.category?.id ?? '',
      imageUrl: product.imageUrl ?? '',
      available: product.available,
    });
    setFormError('');
    setFormOpen(true);
  };

  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError('');
    try {
      const data = await api.upload<{ url: string }>('/uploads/image', file);
      setForm((current) => ({ ...current, imageUrl: data.url }));
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'No fue posible subir la imagen.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    if (form.name.trim().length < 2) {
      setFormError('Ingresa el nombre del producto.');
      return;
    }
    if (!form.price || Number.isNaN(Number(form.price)) || Number(form.price) < 0) {
      setFormError('Ingresa un precio válido.');
      return;
    }
    saveProduct.mutate();
  };

  const list = products.data?.products ?? [];

  return (
    <>
      <Seo title="Productos — YUPPER" description="Gestiona el catálogo de tu comercio." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Comercio"
          title="Productos"
          description="Publica y actualiza los productos visibles para los clientes."
          actions={
            <Button onClick={openCreate} disabled={!approved} leftIcon={<Plus className="size-4" />}>
              Nuevo producto
            </Button>
          }
        />

        {!approved && !profile.isLoading && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
            <p className="text-xs leading-5">
              Tu comercio debe estar aprobado para crear o publicar productos. Puedes revisar el estado en el
              perfil del comercio.
            </p>
          </div>
        )}

        <Card>
          <CardBody>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Buscar productos…"
                aria-label="Buscar productos"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-navy-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-coral-400 focus:ring-4 focus:ring-coral-500/10 dark:border-white/10 dark:bg-ink-800 dark:text-white"
              />
            </div>
          </CardBody>
        </Card>

        {products.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <SkeletonCard key={item} />
            ))}
          </div>
        ) : products.isError ? (
          <ErrorState onRetry={() => void products.refetch()} />
        ) : !list.length ? (
          <EmptyState
            icon={<Package className="size-6" />}
            title={search ? 'No encontramos productos' : 'Tu catálogo está vacío'}
            description={
              search
                ? 'Prueba con otra búsqueda.'
                : 'Agrega tu primer producto para que los clientes puedan solicitarlo.'
            }
            action={
              approved && !search ? (
                <Button onClick={openCreate} leftIcon={<Plus className="size-4" />}>
                  Crear producto
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((product) => (
                <Card key={product.id} className="flex flex-col overflow-hidden">
                  <div className="relative h-36 bg-slate-100 dark:bg-white/5">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt="" className="size-full object-cover" />
                    ) : (
                      <div className="grid size-full place-items-center text-slate-300 dark:text-slate-600">
                        <ImageOff className="size-8" aria-hidden />
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex gap-1.5">
                      <Badge tone={product.available ? 'success' : 'warning'} dot>
                        {product.available ? 'Disponible' : 'No disponible'}
                      </Badge>
                    </div>
                  </div>
                  <CardBody className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-base font-bold text-navy-900 dark:text-white">
                          {product.name}
                        </h2>
                        <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          {product.category?.name ?? 'Sin categoría'}
                        </p>
                      </div>
                      <p className="shrink-0 font-display text-base font-bold text-coral-600 dark:text-coral-400">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                    <p className="mt-2 line-clamp-2 flex-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {product.description ?? 'Sin descripción.'}
                    </p>
                    <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">
                      <Toggle
                        checked={product.available}
                        onChange={() => toggleAvailability.mutate(product)}
                        label="Disponible"
                        disabled={toggleAvailability.isPending}
                      />
                      <div className="mt-3 flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          fullWidth
                          onClick={() => openEdit(product)}
                          leftIcon={<Pencil className="size-3.5" />}
                        >
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Eliminar ${product.name}`}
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

            {products.data && products.data.meta.total > 0 && (
              <Pagination
                page={products.data.meta.page}
                pages={products.data.meta.pages}
                total={products.data.meta.total}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </div>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? 'Editar producto' : 'Nuevo producto'}
        description="La información será visible en el catálogo de tu comercio."
        size="lg"
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          {formError && (
            <p className="rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
              {formError}
            </p>
          )}

          <Input
            label="Nombre del producto"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            required
          />
          <Textarea
            label="Descripción"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            placeholder="Ingredientes, presentación o detalles relevantes."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Precio"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
              required
            />
            <Select
              label="Categoría"
              value={form.categoryId}
              onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))}
            >
              <option value="">Sin categoría</option>
              {categories.data?.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <p className="mb-1.5 text-sm font-semibold text-navy-900 dark:text-slate-100">Imagen</p>
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-20 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/5">
                {form.imageUrl ? (
                  <img src={form.imageUrl} alt="" className="size-full object-cover" />
                ) : (
                  <ImageOff className="size-6 text-slate-300" aria-hidden />
                )}
              </span>
              <div>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={uploadImage}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInput.current?.click()}
                  loading={uploading}
                  leftIcon={<Camera className="size-4" />}
                >
                  Subir imagen
                </Button>
                <p className="mt-1.5 text-[11px] text-slate-400">JPG, PNG o WebP. Máximo 3 MB.</p>
              </div>
              {form.imageUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setForm((current) => ({ ...current, imageUrl: '' }))}
                >
                  Quitar
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
            <Toggle
              checked={form.available}
              onChange={(checked) => setForm((current) => ({ ...current, available: checked }))}
              label="Producto disponible"
              description="Los productos no disponibles no se muestran a los clientes."
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={saveProduct.isPending}>
              {form.id ? 'Guardar cambios' : 'Crear producto'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && removeProduct.mutate(deleteTarget.id)}
        loading={removeProduct.isPending}
        danger
        title="Eliminar producto"
        description={`¿Confirmas que deseas eliminar “${deleteTarget?.name ?? ''}”? Esta acción no se puede deshacer.`}
        confirmLabel="Sí, eliminar"
      />
    </>
  );
}
