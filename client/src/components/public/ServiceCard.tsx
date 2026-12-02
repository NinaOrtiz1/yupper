import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Clock3 } from 'lucide-react';
import { ServiceIcon } from '@/components/ServiceIcon';
import { Badge } from '@/components/ui/Badge';
import type { ServiceFeature } from '@/lib/types';

const visuals: Record<string, string> = {
  customer: '/assets/images/illustration-2.png',
  driver: '/assets/images/car.png',
  merchant: '/assets/images/restaurant.png',
  delivery: '/assets/images/delivery.svg',
  food: '/assets/images/food.png',
  fleet: '/assets/images/rent.png',
};

export function ServiceCard({ service }: { service: ServiceFeature }) {
  const image = visuals[service.slug];
  const isAvailable = service.status === 'ACTIVE';
  const isFeatured = service.slug === 'delivery';
  const serviceName = isFeatured ? 'YUPPER' : service.name;
  const isComingSoon = ['COMING_SOON', 'IN_DEVELOPMENT', 'DISABLED'].includes(service.status ?? 'ACTIVE');
  const isInDevelopment = service.status === 'IN_DEVELOPMENT';
  const badgeLabel =
    service.status === 'DISABLED'
      ? 'Deshabilitado'
      : service.status === 'IN_DEVELOPMENT'
        ? 'En desarrollo'
        : 'Próximamente';
  const link = `/servicios/${service.slug}`;

  return (
    <article
      className={`yupper-card group ${
        isAvailable ? 'yupper-card-interactive' : ''
      } ${isFeatured ? 'lg:col-span-3 lg:grid lg:grid-cols-2' : ''} ${isComingSoon ? 'saturate-[0.9]' : ''}`}
    >
      <div className={`relative h-48 overflow-hidden bg-neutral-900 ${isFeatured ? 'lg:h-full lg:min-h-[20rem]' : ''}`}>
        {image ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            className={`absolute inset-0 size-full object-cover ${
              isFeatured ? 'object-contain p-10 brightness-0 invert' : ''
            }`}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-neutral-800 to-neutral-950 text-[rgb(var(--brand-yellow-rgb))]">
            <ServiceIcon name={service.icon ?? service.slug} className="size-16" />
          </div>
        )}
        {isComingSoon && <div className="absolute inset-0 bg-black/35" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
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
        <div className="absolute inset-x-5 bottom-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">
            {isFeatured ? 'Servicio principal' : 'Ecosistema YUPPER'}
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold text-white">{serviceName}</h3>
        </div>
      </div>

      <div className="flex flex-col p-6 lg:p-7">
        <p className="text-base leading-7 text-slate-600 dark:text-slate-300">{service.shortDescription}</p>
        <ul className="mt-4 space-y-2">
          {service.features.slice(0, 3).map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
              {isAvailable ? (
                <Check className="mt-0.5 size-4 shrink-0 text-[rgb(var(--brand-yellow-ink))]" aria-hidden />
              ) : (
                <Clock3 className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
              )}
              <span>{feature.replace(/\s*\(próximamente\)/i, '')}</span>
            </li>
          ))}
        </ul>
        {isAvailable ? (
          <Link
            to={link}
            className="mt-auto inline-flex min-h-11 items-center gap-2 pt-6 text-sm font-bold text-[rgb(var(--brand-yellow-ink))] transition-colors hover:text-black dark:text-[rgb(var(--brand-yellow-rgb))] dark:hover:text-white"
          >
            Explorar servicio
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <span className="mt-auto inline-flex min-h-11 cursor-not-allowed items-center gap-2 pt-6 text-sm font-semibold text-slate-500 dark:text-slate-400">
            No disponible todavía
          </span>
        )}
      </div>
    </article>
  );
}
