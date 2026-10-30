import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { formatDate } from '@/lib/format';
import type { NewsPost } from '@/lib/types';

const categoryTones: Record<string, string> = {
  Actualizaciones: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200',
  Seguridad: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  Plataforma: 'bg-coral-50 text-coral-700 dark:bg-coral-500/15 dark:text-coral-300',
  Próximamente: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300',
};

export function NewsCard({ post }: { post: NewsPost }) {
  return (
    <article className="yupper-card yupper-card-interactive group flex h-full flex-col border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-ink-800">
      <div className="flex items-center justify-between gap-3">
        <span
          className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
            categoryTones[post.category] ?? 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200'
          }`}
        >
          {post.category}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
          <CalendarDays className="size-3.5" aria-hidden />
          {formatDate(post.publishedAt)}
        </span>
      </div>
      <h3 className="mt-4 font-display text-lg font-bold leading-snug text-navy-900 transition group-hover:text-coral-600 dark:text-white dark:group-hover:text-coral-300">
        <Link to={`/novedades/${post.slug}`} className="focus-visible:outline-none">
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{post.excerpt}</p>
      <Link
        to={`/novedades/${post.slug}`}
        className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white"
      >
        Leer publicación
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
      </Link>
    </article>
  );
}
