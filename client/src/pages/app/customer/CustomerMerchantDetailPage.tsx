import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, MapPin, Package, Phone, ShoppingBag, Store } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/Feedback';
import { Select, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import { api, ApiError } from '@/lib/api';
import { formatCurrency } from '@/lib/format';
import type { MerchantSummary, Product, ServiceRequest } from '@/lib/types';

interface MerchantDetail extends MerchantSummary {
  products: Product[];
}

export function CustomerMerchantDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [requestOpen, setRequestOpen] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [type, setType] = useState('ORDER');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const query = useQuery({
    queryKey: ['customer', 'merchant', slug],
    queryFn: () => api.get<{ merchant: MerchantDetail }>(`/customer/merchants/${slug}`),
    enabled: Boolean(slug),
  });

  const createRequest = useMutation({
    mutationFn: () =>
      api.post<{ request: ServiceRequest }>('/customer/requests', {
        merchantId: query.data?.merchant.id,
        productId: product?.id || undefined,
        type,
        address,
        notes: notes || undefined,
      }),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['customer'] });
      setRequestOpen(false);
      setAddress('');
      setNotes('');
      show({
        title: 'Solicitud enviada',
        description: `Referencia ${data.request.reference}. El comercio revisará tu solicitud.`,
        tone: 'success',
      });
      navigate('/app/solicitudes');
    },
    onError: (mutationError) => {
      setError(
        mutationError instanceof ApiError
          ? mutationError.message
          : 'No fue posible enviar la solicitud. Intenta nuevamente.',
      );
    },
  });

  const openRequest = (selected: Product | null) => {
    setProduct(selected);
    setType(selected ? 'ORDER' : 'QUOTE');
    setError('');
    setRequestOpen(true);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (address.trim().length < 8) {
      setError('Ingresa una dirección o punto de referencia de al menos 8 caracteres.');
      return;
    }
    createRequest.mutate();
  };

  if (query.isLoading) return <PageLoader />;
  if (query.isError || !query.data?.merchant) {
    return (
      <div className="space-y-6">
        <Link
          to="/app/comercios"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden /> Volver a comercios
        </Link>
        <ErrorState
          title="Comercio no disponible"
          description="El comercio no existe o no está disponible para solicitudes."
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  }

  const merchant = query.data.merchant;

  return (
    <>
      <Seo title={`${merchant.name} — YUPPER`} description={merchant.description ?? 'Catálogo del comercio en YUPPER.'} noindex />
      <div className="space-y-6">
        <Link
          to="/app/comercios"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden /> Volver a comercios
        </Link>

        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft dark:border-white/10 dark:bg-ink-800/80">
          <div className="relative h-40 bg-navy-900 sm:h-52">
            {merchant.coverUrl ? (
              <img src={merchant.coverUrl} alt="" className="size-full object-cover" />
            ) : (
              <div className="hero-shell size-full" aria-hidden />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-ink-900/10 to-transparent" aria-hidden />
          </div>
          <div className="relative p-5 pt-0 sm:p-6 sm:pt-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <span className="-mt-9 grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border-4 border-white bg-navy-900 text-white shadow-lg dark:border-ink-800 dark:bg-white dark:text-navy-900">
                  {merchant.logoUrl ? (
                    <img src={merchant.logoUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <Store className="size-8" aria-hidden />
                  )}
                </span>
                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-2xl font-bold text-navy-900 dark:text-white">{merchant.name}</h1>
                    <Badge tone={merchant.isOpen ? 'success' : 'warning'} dot>
                      {merchant.isOpen ? 'Abierto' : 'Cerrado'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-coral-600 dark:text-coral-400">
                    {merchant.category}
                  </p>
                </div>
              </div>
              <Button
                onClick={() => openRequest(null)}
                disabled={!merchant.isOpen}
                leftIcon={<ShoppingBag className="size-4" />}
              >
                {merchant.isOpen ? 'Solicitar servicio' : 'Comercio cerrado'}
              </Button>
            </div>

            <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              {merchant.description ?? 'El comercio aún no ha agregado una descripción.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
              {merchant.address && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" aria-hidden /> {merchant.address}
                </span>
              )}
              {merchant.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5" aria-hidden /> {merchant.phone}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Package className="size-3.5" aria-hidden /> {merchant.products.length} productos disponibles
              </span>
            </div>
          </div>
        </div>

        <div>
          <PageHeader title="Catálogo" description="Productos disponibles publicados por el comercio." />
          {!merchant.products.length ? (
            <EmptyState
              className="mt-4"
              icon={<Package className="size-6" />}
              title="Catálogo vacío"
              description="Aún no hay productos disponibles. Puedes enviar una solicitud general al comercio."
              action={
                <Button variant="outline" onClick={() => openRequest(null)} disabled={!merchant.isOpen}>
                  Enviar solicitud general
                </Button>
              }
            />
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {merchant.products.map((item) => (
                <Card key={item.id} className="flex flex-col overflow-hidden">
                  <div className="relative h-36 bg-slate-100 dark:bg-white/5">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" className="size-full object-cover" />
                    ) : (
                      <div className="grid size-full place-items-center text-slate-300 dark:text-slate-600">
                        <Package className="size-8" aria-hidden />
                      </div>
                    )}
                    {!item.available && (
                      <span className="absolute left-3 top-3">
                        <Badge tone="warning">No disponible</Badge>
                      </span>
                    )}
                  </div>
                  <CardBody className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-navy-900 dark:text-white">{item.name}</h3>
                      <p className="shrink-0 font-display text-base font-bold text-coral-600 dark:text-coral-400">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                    <p className="mt-1 line-clamp-2 flex-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {item.description ?? 'Sin descripción.'}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      fullWidth
                      onClick={() => openRequest(item)}
                      disabled={!merchant.isOpen}
                    >
                      Solicitar este producto
                    </Button>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-between">
          <Link to="/app/solicitudes" className={buttonStyles({ variant: 'subtle', size: 'sm' })}>
            Ver mis solicitudes
          </Link>
        </div>
      </div>

      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title={product ? `Solicitar ${product.name}` : `Solicitar a ${merchant.name}`}
        description="Completa los datos para que el comercio pueda atender tu solicitud."
      >
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {error && (
            <p className="rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-700 dark:bg-coral-500/10 dark:text-coral-300">
              {error}
            </p>
          )}

          {product ? (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5">
              <div>
                <p className="text-sm font-bold text-navy-900 dark:text-white">{product.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Producto seleccionado</p>
              </div>
              <p className="font-display font-bold text-navy-900 dark:text-white">{formatCurrency(product.price)}</p>
            </div>
          ) : (
            <Select label="Tipo de solicitud" value={type} onChange={(event) => setType(event.target.value)}>
              <option value="QUOTE">Cotización</option>
              <option value="RESERVATION">Reserva</option>
              <option value="ORDER">Pedido general</option>
            </Select>
          )}

          <Textarea
            label="Dirección o punto de referencia"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Ej. Av. Principal, edificio 4, apartamento 2B"
            required
            minLength={8}
          />
          <Textarea
            label="Notas para el comercio"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Detalles adicionales, horario preferido o instrucciones."
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRequestOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={createRequest.isPending}>
              Enviar solicitud
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
