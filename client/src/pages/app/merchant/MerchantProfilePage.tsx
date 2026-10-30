import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, ImageOff, Save, Store } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { ErrorState, PageLoader } from '@/components/ui/Feedback';
import { Input, Textarea } from '@/components/ui/Field';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/context/ToastContext';
import { api, ApiError } from '@/lib/api';
import type { MerchantSummary } from '@/lib/types';

interface ProfileForm {
  name: string;
  description: string;
  category: string;
  address: string;
  phone: string;
  logoUrl: string;
  coverUrl: string;
  isOpen: boolean;
}

export function MerchantProfilePage() {
  const { show } = useToast();
  const queryClient = useQueryClient();
  const logoInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<ProfileForm>({
    name: '',
    description: '',
    category: '',
    address: '',
    phone: '',
    logoUrl: '',
    coverUrl: '',
    isOpen: false,
  });
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState<'logo' | 'cover' | null>(null);

  const query = useQuery({
    queryKey: ['merchant', 'profile'],
    queryFn: () => api.get<{ merchant: MerchantSummary }>('/merchant/profile'),
  });

  useEffect(() => {
    const merchant = query.data?.merchant;
    if (!merchant) return;
    setForm({
      name: merchant.name,
      description: merchant.description ?? '',
      category: merchant.category,
      address: merchant.address ?? '',
      phone: merchant.phone ?? '',
      logoUrl: merchant.logoUrl ?? '',
      coverUrl: merchant.coverUrl ?? '',
      isOpen: merchant.isOpen,
    });
  }, [query.data]);

  const save = useMutation({
    mutationFn: () =>
      api.patch<{ merchant: MerchantSummary }>('/merchant/profile', {
        name: form.name,
        description: form.description || null,
        category: form.category,
        address: form.address || null,
        phone: form.phone || null,
        logoUrl: form.logoUrl || null,
        coverUrl: form.coverUrl || null,
        isOpen: form.isOpen,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['merchant'] });
      show({ title: 'Perfil del comercio actualizado', tone: 'success' });
    },
    onError: (mutationError) =>
      setError(
        mutationError instanceof ApiError
          ? mutationError.message
          : 'No fue posible guardar el perfil del comercio.',
      ),
  });

  const upload = async (event: ChangeEvent<HTMLInputElement>, field: 'logoUrl' | 'coverUrl') => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(field === 'logoUrl' ? 'logo' : 'cover');
    setError('');
    try {
      const data = await api.upload<{ url: string }>('/uploads/image', file);
      setForm((current) => ({ ...current, [field]: data.url }));
    } catch (uploadError) {
      setError(uploadError instanceof ApiError ? uploadError.message : 'No fue posible subir la imagen.');
    } finally {
      setUploading(null);
      event.target.value = '';
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (form.name.trim().length < 2) {
      setError('Ingresa el nombre del comercio.');
      return;
    }
    if (form.category.trim().length < 2) {
      setError('Ingresa una categoría.');
      return;
    }
    save.mutate();
  };

  if (query.isLoading) return <PageLoader />;
  if (query.isError || !query.data?.merchant) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  const merchant = query.data.merchant;

  return (
    <>
      <Seo title="Perfil del comercio — YUPPER" description="Edita la información pública de tu comercio." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Comercio"
          title="Perfil del comercio"
          description="La información que verán los clientes en el directorio y en tu catálogo."
          actions={<StatusBadge status={merchant.status ?? 'PENDING'} />}
        />

        {merchant.status !== 'APPROVED' && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-200">
            {merchant.status === 'SUSPENDED'
              ? 'Tu comercio está suspendido y no es visible para los clientes. Contacta a administración para revisar el caso.'
              : 'Tu comercio está pendiente de aprobación. Puedes completar el perfil mientras administración lo revisa.'}
          </div>
        )}

        <form onSubmit={submit} className="space-y-6" noValidate>
          {error && (
            <p className="rounded-xl bg-coral-50 px-3 py-2 text-sm font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
              {error}
            </p>
          )}

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Imágenes</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Usa imágenes horizontales para la portada y cuadradas para el logo.
              </p>
            </CardHeader>
            <CardBody className="space-y-5">
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/5">
                <div className="relative h-40 bg-navy-900 sm:h-52">
                  {form.coverUrl ? (
                    <img src={form.coverUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <div className="hero-shell grid size-full place-items-center text-white/50">
                      <ImageOff className="size-8" aria-hidden />
                    </div>
                  )}
                </div>
                <input
                  ref={coverInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(event) => upload(event, 'coverUrl')}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute right-3 top-3"
                  onClick={() => coverInput.current?.click()}
                  loading={uploading === 'cover'}
                  leftIcon={<Camera className="size-4" />}
                >
                  Cambiar portada
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-300 dark:border-white/10 dark:bg-ink-800">
                  {form.logoUrl ? (
                    <img src={form.logoUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <Store className="size-7" aria-hidden />
                  )}
                </span>
                <div>
                  <input
                    ref={logoInput}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(event) => upload(event, 'logoUrl')}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => logoInput.current?.click()}
                    loading={uploading === 'logo'}
                    leftIcon={<Camera className="size-4" />}
                  >
                    Cambiar logo
                  </Button>
                  <p className="mt-1.5 text-[11px] text-slate-400">JPG, PNG o WebP. Máximo 3 MB.</p>
                </div>
                {form.logoUrl && (
                  <Button variant="ghost" size="sm" onClick={() => setForm((current) => ({ ...current, logoUrl: '' }))}>
                    Quitar logo
                  </Button>
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-navy-900 dark:text-white">Información pública</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nombre del comercio"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  required
                />
                <Input
                  label="Categoría"
                  value={form.category}
                  onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                  hint="Ej. Restaurante, Farmacia, Tienda."
                  required
                />
              </div>
              <Textarea
                label="Descripción"
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                placeholder="Describe tu comercio, productos y horarios."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Dirección"
                  value={form.address}
                  onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
                  placeholder="Opcional"
                />
                <Input
                  label="Teléfono"
                  type="tel"
                  value={form.phone}
                  onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                  placeholder="Opcional"
                />
              </div>
              <div className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
                <Toggle
                  checked={form.isOpen}
                  onChange={(checked) => setForm((current) => ({ ...current, isOpen: checked }))}
                  label="Comercio abierto"
                  description="Controla si los clientes pueden enviar solicitudes."
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/10">
                <Badge tone={merchant.isOpen ? 'success' : 'warning'} dot>
                  Estado público: {merchant.isOpen ? 'abierto' : 'cerrado'}
                </Badge>
                <Button type="submit" loading={save.isPending} leftIcon={<Save className="size-4" />}>
                  Guardar perfil
                </Button>
              </div>
            </CardBody>
          </Card>
        </form>
      </div>
    </>
  );
}
