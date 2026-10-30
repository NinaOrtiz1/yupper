import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { ServiceIcon } from '@/components/ServiceIcon';
import { Badge } from '@/components/ui/Badge';
import type { ServiceFeature } from '@/lib/types';

const visuals: Record<string, string> = {
  customer: '/assets/images/illustration-2.png',
  driver: '/assets/images/car.png',
  merchant: '/assets/images/restaurant.png',
};

export function ServiceCard({ service, index = 0 }: { service: ServiceFeature; index?: number }) {
  const image = visuals[service.slug] ?? '/assets/images/illustration-1.png';
  const isComingSoon = ['COMING_SOON', 'IN_DEVELOPMENT', 'DISABLED'].includes(service.status ?? 'ACTIVE');
  const isInDevelopment = service.status === 'IN_DEVELOPMENT';
  const badgeLabel =
    service.status === 'DISABLED'
      ? 'Deshabilitado'
      : service.status === 'IN_DEVELOPMENT'
        ? 'En desarrollo'
        : 'Próximamente';
  const link = service.status === 'ACTIVE' ? `/servicios/${service.slug}` : `/servicios/proximamente/${service.slug}`;

  return (
    <article
      className={`yupper-card yupper-card-interactive group relative overflow-hidden border border-slate-200/80 bg-white dark:border-white/10 dark:bg-ink-800 ${
        index === 0 ? 'lg:-mt-6' : ''
      } ${isComingSoon ? 'opacity-90 saturate-[0.8]' : ''}`}
    >
      <div className="relative h-44 overflow-hidden bg-black">
        <img
          src={image}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover opacity-85 transition duration-500 group-hover:scale-[1.03]"
        />
        {isComingSoon && <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-[1px]" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="absolute left-5 top-5 grid size-11 place-items-center rounded-2xl border border-white/20 bg-white/15 text-white backdrop-blur-md">
          <ServiceIcon name={service.icon ?? service.slug} className="size-5" />
        </div>
        <div className="absolute right-5 top-5">
          {isComingSoon ? (
            <Badge tone={isInDevelopment ? 'warning' : 'neutral'}>{badgeLabel}</Badge>
          ) : (
            <Badge tone="success" dot>
              Disponible en web
            </Badge>
          )}
        </div>
        {isComingSoon && (
          <div className="absolute inset-0 grid place-items-center">
            <span className="rounded-full border border-white/20 bg-slate-950/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white shadow-lg backdrop-blur-sm">
              {badgeLabel}
            </span>
          </div>
        )}
        <div className="absolute inset-x-5 bottom-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Ecosistema YUPPER</p>
          <h3 className="mt-1 font-display text-xl font-bold text-white">{service.name}</h3>
        </div>
      </div>

      <div className="p-6">
        <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">{service.shortDescription}</p>
        <ul className="mt-4 space-y-2">
          {service.features.slice(0, 3).map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden />
              <span>{feature.replace(/\s*\(próximamente\)/i, '')}</span>
            </li>
          ))}
        </ul>
        <Link
          to={link}
          className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-navy-900 transition group-hover:text-coral-600 dark:text-white dark:group-hover:text-coral-300"
        >
          {isComingSoon ? 'Ver estado del módulo' : 'Conocer servicio'}
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
