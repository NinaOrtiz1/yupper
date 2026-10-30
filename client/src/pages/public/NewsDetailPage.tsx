import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  Copy,
  Newspaper,
  Share2,
  UserRound,
} from 'lucide-react';
import { Seo } from '@/components/Seo';
import { Breadcrumbs } from '@/components/public/Breadcrumbs';
import { NewsCard } from '@/components/public/NewsCard';
import { CtaBand } from '@/components/public/CtaBand';
import { PageLoader, ErrorState } from '@/components/ui/Feedback';
import { useNews, useNewsPost } from '@/hooks/usePublicData';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/lib/format';

function renderBody(body: string) {
  const blocks = body.split(/\n{2,}/).filter((block) => block.trim().length > 0);

  return blocks.map((block, index) => {
    const trimmed = block.trim();
    if (trimmed.startsWith('### ')) {
      return (
        <h3 key={index} className="mb-3 mt-8 font-display text-lg font-bold text-navy-900 dark:text-white">
          {trimmed.slice(4)}
        </h3>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h2 key={index} className="mb-3 mt-10 font-display text-2xl font-bold text-navy-900 dark:text-white">
          {trimmed.slice(3)}
        </h2>
      );
    }
    const lines = trimmed.split('\n').map((line) => line.trim()).filter(Boolean);
    if (lines.every((line) => line.startsWith('- ') || line.startsWith('• '))) {
      return (
        <ul key={index} className="my-5 list-disc space-y-2 pl-5 text-slate-600 dark:text-slate-300">
          {lines.map((line, lineIndex) => (
            <li key={lineIndex}>{line.replace(/^[-•]\s+/, '')}</li>
          ))}
        </ul>
      );
    }
    if (lines.every((line) => /^\d+\.\s/.test(line))) {
      return (
        <ol key={index} className="my-5 list-decimal space-y-2 pl-5 text-slate-600 dark:text-slate-300">
          {lines.map((line, lineIndex) => (
            <li key={lineIndex}>{line.replace(/^\d+\.\s+/, '')}</li>
          ))}
        </ol>
      );
    }
    return (
      <p key={index} className="mb-5 text-[15px] leading-8 text-slate-600 dark:text-slate-300 sm:text-base">
        {trimmed}
      </p>
    );
  });
}

export function NewsDetailPage() {
  const { slug } = useParams();
  const news = useNewsPost(slug);
  const latest = useNews({ pageSize: 3 });
  const { show } = useToast();
  const post = news.data?.post;
  const related = (latest.data?.posts ?? []).filter((item) => item.slug !== slug).slice(0, 2);
  const readingMinutes = post?.body
    ? Math.max(1, Math.round(post.body.split(/\s+/).filter(Boolean).length / 200))
    : 1;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: post?.title ?? 'YUPPER',
          text: post?.excerpt,
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      show({ title: 'Enlace copiado', description: 'La publicación está lista para compartir.', tone: 'success' });
    } catch {
      show({
        title: 'No se pudo compartir',
        description: 'Copia el enlace desde la barra de direcciones.',
        tone: 'info',
      });
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      show({ title: 'Enlace copiado', tone: 'success' });
    } catch {
      show({ title: 'No se pudo copiar el enlace', tone: 'error' });
    }
  };

  if (news.isLoading) {
    return (
      <div className="pt-24">
        <PageLoader label="Cargando publicación…" />
      </div>
    );
  }

  if (news.isError) {
    return (
      <div className="container-page pb-24 pt-32">
        <ErrorState
          title="No pudimos cargar esta publicación"
          description="Es posible que el enlace no esté disponible o que la publicación haya cambiado."
          onRetry={() => news.refetch()}
        />
        <div className="mt-6 text-center">
          <Link to="/novedades" className="text-sm font-bold text-coral-600 hover:underline dark:text-coral-400">
            Volver a novedades
          </Link>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container-page pb-24 pt-32">
        <ErrorState
          title="Publicación no encontrada"
          description="El contenido que buscas no existe o no está publicado."
        />
        <div className="mt-6 text-center">
          <Link to="/novedades" className="text-sm font-bold text-coral-600 hover:underline dark:text-coral-400">
            Ver todas las novedades
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Seo
        title={`${post.title} — YUPPER`}
        description={post.excerpt}
        path={`/novedades/${post.slug}`}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          inLanguage: 'es',
          publisher: { '@type': 'Organization', name: 'YUPPER' },
        }}
      />

      <section className="relative overflow-hidden border-b border-slate-200 bg-white pb-12 pt-28 dark:border-white/10 dark:bg-ink-900 sm:pt-32">
        <div
          className="pointer-events-none absolute -right-32 top-0 size-[380px] rounded-full bg-cyan-400/10 blur-[100px]"
          aria-hidden
        />
        <div className="container-page relative max-w-3xl">
          <Breadcrumbs
            items={[
              { label: 'Novedades', to: '/novedades' },
              { label: post.title },
            ]}
          />
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-navy-900 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white dark:bg-white dark:text-navy-900">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <CalendarDays className="size-3.5" aria-hidden /> {formatDate(post.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="size-3.5" aria-hidden /> {readingMinutes} min de lectura
            </span>
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold leading-[1.12] text-navy-900 dark:text-white sm:text-4xl lg:text-[2.75rem]">
            {post.title}
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-400 sm:text-lg">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-white/5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="grid size-8 place-items-center rounded-full bg-navy-50 text-navy-700 dark:bg-white/5 dark:text-cyan-300">
                <UserRound className="size-4" aria-hidden />
              </span>
              Publicado por el equipo YUPPER
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:text-navy-900 dark:border-white/10 dark:bg-ink-800 dark:text-slate-300 dark:hover:text-white"
              >
                <Copy className="size-3.5" aria-hidden /> Copiar enlace
              </button>
              <button
                type="button"
                onClick={share}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-navy-900 px-3 text-xs font-semibold text-white transition hover:bg-navy-800 dark:bg-white dark:text-navy-900"
              >
                <Share2 className="size-3.5" aria-hidden /> Compartir
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-mist py-12 dark:bg-ink-900 sm:py-16">
        <div className="container-page">
          <article className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-white/10 dark:bg-ink-800 sm:p-10">
            {post.body ? (
              <div className="prose-yupper max-w-none">{renderBody(post.body)}</div>
            ) : (
              <p className="text-sm text-slate-500">El contenido completo de esta publicación no está disponible.</p>
            )}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6 dark:border-white/5">
              <Link
                to="/novedades"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white"
              >
                <ArrowLeft className="size-4" aria-hidden /> Todas las novedades
              </Link>
              <button
                type="button"
                onClick={share}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-navy-900 dark:text-slate-400 dark:hover:text-white"
              >
                <Share2 className="size-4" aria-hidden /> Compartir publicación
              </button>
            </div>
          </article>

          {related.length > 0 && (
            <div className="mx-auto mt-14 max-w-5xl">
              <div className="flex items-center justify-between gap-3">
                <h2 className="inline-flex items-center gap-2 font-display text-xl font-bold text-navy-900 dark:text-white">
                  <Newspaper className="size-5 text-coral-500" aria-hidden /> Más novedades
                </h2>
                <Link
                  to="/novedades"
                  className="inline-flex items-center gap-1 text-sm font-bold text-navy-900 dark:text-white"
                >
                  Ver todas <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {related.map((item) => (
                  <NewsCard key={item.id} post={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <CtaBand
        title="Sé parte de las novedades de YUPPER."
        description="Crea tu cuenta y accede a YUPPER Web para conocer la plataforma desde dentro."
        secondaryLabel="Explorar servicios"
        secondaryTo="/servicios"
      />
    </>
  );
}
