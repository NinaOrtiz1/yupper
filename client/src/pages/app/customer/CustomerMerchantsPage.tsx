import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, MapPin, Package, Search, Store } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Seo } from '@/components/Seo';
import { Badge } from '@/components/ui/Badge';
import { Card, CardBody } from '@/components/ui/Card';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { Select } from '@/components/ui/Field';
import { Pagination } from '@/components/ui/Pagination';
import { useDebounce } from '@/hooks/useDebounce';
import { api, queryString } from '@/lib/api';
import type { MerchantSummary } from '@/lib/types';

interface MerchantsResponse {
  merchants: MerchantSummary[];
  categories: string[];
  meta: { page: number; pageSize: number; total: number; pages: number };
}

export function CustomerMerchantsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 350);

  const query = useQuery({
    queryKey: ['customer', 'merchants', { page, search: debouncedSearch, category }],
    queryFn: () =>
      api.get<MerchantsResponse>(
        `/customer/merchants${queryString({ page, pageSize: 9, search: debouncedSearch, category })}`,
      ),
  });

  const data = query.data;

  return (
    <>
      <Seo title="Comercios — YUPPER" description="Explora comercios disponibles en YUPPER." noindex />
      <div className="space-y-6">
        <PageHeader
          eyebrow="Directorio"
          title="Comercios"
          description="Encuentra comercios aprobados, revisa su catálogo y envía una solicitud."
        />

        <Card>
          <CardBody className="grid gap-3 sm:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Buscar por nombre, categoría o descripción…"
                aria-label="Buscar comercios"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-navy-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-coral-400 focus:ring-4 focus:ring-coral-500/10 dark:border-white/10 dark:bg-ink-800 dark:text-white"
              />
            </div>
            <Select
              label=""
              aria-label="Filtrar por categoría"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="">Todas las categorías</option>
              {data?.categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </CardBody>
        </Card>

        {query.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <SkeletonCard key={item} />
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : !data?.merchants.length ? (
          <EmptyState
            icon={<Store className="size-6" />}
            title="No encontramos comercios"
            description="Prueba con otra búsqueda o elimina el filtro de categoría."
          />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.merchants.map((merchant) => (
                <Link
                  key={merchant.id}
                  to={`/app/comercios/${merchant.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft transition hover:-translate-y-0.5 hover:border-coral-300 hover:shadow-card dark:border-white/10 dark:bg-ink-800/80 dark:hover:border-coral-500/30"
                >
                  <div className="relative h-32 overflow-hidden bg-navy-900">
                    {merchant.coverUrl ? (
                      <img
                        src={merchant.coverUrl}
                        alt=""
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="hero-shell size-full" aria-hidden />
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink-900/70 to-transparent" aria-hidden />
                    <span className="absolute left-3 top-3">
                      <Badge tone={merchant.isOpen ? 'success' : 'warning'} dot>
                        {merchant.isOpen ? 'Abierto' : 'Cerrado'}
                      </Badge>
                    </span>
                  </div>
                  <div className="relative flex flex-1 flex-col p-4 pt-0">
                    <span className="-mt-6 grid size-12 place-items-center overflow-hidden rounded-xl border-2 border-white bg-navy-900 text-white shadow-md dark:border-ink-800 dark:bg-white dark:text-navy-900">
                      {merchant.logoUrl ? (
                        <img src={merchant.logoUrl} alt="" className="size-full object-cover" />
                      ) : (
                        <Store className="size-5" aria-hidden />
                      )}
                    </span>
                    <h2 className="mt-2 font-display text-base font-bold text-navy-900 dark:text-white">
                      {merchant.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-coral-600 dark:text-coral-400">
                      {merchant.category}
                    </p>
                    <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {merchant.description ?? 'Sin descripción por el momento.'}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Package className="size-3.5" aria-hidden /> {merchant._count?.products ?? 0} productos
                      </span>
                      {merchant.address && (
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <MapPin className="size-3.5 shrink-0" aria-hidden />
                          <span className="truncate">{merchant.address}</span>
                        </span>
                      )}
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-coral-600 dark:text-coral-400">
                      Ver catálogo <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {data.meta.total > 0 && (
              <Pagination page={data.meta.page} pages={data.meta.pages} total={data.meta.total} onPageChange={setPage} />
            )}
          </>
        )}
      </div>
    </>
  );
}
