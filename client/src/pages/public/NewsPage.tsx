import { useSearchParams } from 'react-router-dom';
import { CalendarDays, Newspaper } from 'lucide-react';
import { clsx } from 'clsx';
import { Seo } from '@/components/Seo';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/public/PageHero';
import { NewsCard } from '@/components/public/NewsCard';
import { Pagination } from '@/components/ui/Pagination';
import { ErrorState, SkeletonCard } from '@/components/ui/Feedback';
import { EmptyState } from '@/components/ui/Feedback';
import { useNews } from '@/hooks/usePublicData';

const categories = ['Todas', 'Actualizaciones', 'Seguridad', 'Plataforma', 'Próximamente'];

export function NewsPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('categoria') ?? '';
  const page = Math.max(1, Number(params.get('pagina') ?? '1') || 1);
  const news = useNews({ page, pageSize: 9, category: category || undefined });

  const update = (next: { category?: string; page?: number }) => {
    const search = new URLSearchParams(params);
    if (next.category !== undefined) {
      if (!next.category) search.delete('categoria');
      else search.set('categoria', next.category);
    }
    if (next.page !== undefined) {
      if (next.page <= 1) search.delete('pagina');
      else search.set('pagina', String(next.page));
    }
    setParams(search, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Seo
        title="Novedades — YUPPER"
        description="Anuncios, actualizaciones y avances de la plataforma YUPPER."
        path="/novedades"
      />
      <PageHero
        eyebrow="Novedades"
        title="Lo último del ecosistema YUPPER."
        description="Anuncios y actualizaciones sobre la plataforma, sus servicios y su evolución. Todo el contenido se publica desde el panel administrativo."
        breadcrumbs={[{ label: 'Novedades' }]}
      />

      <section className="section-pad bg-mist dark:bg-ink-900">
        <div className="container-page">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filtrar por categoría">
            {categories.map((item) => {
              const value = item === 'Todas' ? '' : item;
              const active = category === value;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => update({ category: value, page: 1 })}
                  className={clsx(
                    'rounded-full border px-4 py-2 text-xs font-bold transition',
                    active
                      ? 'border-navy-900 bg-navy-900 text-white dark:border-white dark:bg-white dark:text-navy-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-navy-900 dark:border-white/10 dark:bg-ink-800 dark:text-slate-300 dark:hover:text-white',
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <div className="mt-8">
            {news.isLoading ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <SkeletonCard key={index} />
                ))}
              </div>
            ) : news.isError ? (
              <ErrorState
                title="No pudimos cargar las novedades"
                description="Revisa la conexión e intenta nuevamente."
                onRetry={() => news.refetch()}
              />
            ) : news.data && news.data.posts.length > 0 ? (
              <>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {news.data.posts.map((post, index) => (
                    <Reveal key={post.id} delay={Math.min(index, 5) * 50}>
                      <NewsCard post={post} />
                    </Reveal>
                  ))}
                </div>
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <CalendarDays className="size-3.5" aria-hidden /> Publicaciones administradas por YUPPER
                  </span>
                  <Pagination
                    page={news.data.meta.page}
                    pages={news.data.meta.pages}
                    total={news.data.meta.total}
                    onPageChange={(nextPage) => update({ page: nextPage })}
                  />
                </div>
              </>
            ) : (
              <EmptyState
                icon={<Newspaper className="size-6" aria-hidden />}
                title={category ? 'No hay publicaciones en esta categoría' : 'Aún no hay novedades publicadas'}
                description={
                  category
                    ? 'Prueba con otra categoría o consulta todas las publicaciones.'
                    : 'Cuando el equipo administrativo publique una novedad, aparecerá en esta sección.'
                }
                action={
                  category ? (
                    <button
                      type="button"
                      onClick={() => update({ category: '', page: 1 })}
                      className="text-sm font-bold text-coral-600 hover:underline dark:text-coral-400"
                    >
                      Ver todas las categorías
                    </button>
                  ) : undefined
                }
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
