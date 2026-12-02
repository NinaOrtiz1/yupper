import type { ReactNode } from 'react';
import { CalendarClock, MapPin, Package, Phone, Store, UserRound } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { formatCurrency, formatDate } from '@/lib/format';
import type { ServiceRequest } from '@/lib/types';

const typeLabels: Record<string, string> = {
  ORDER: 'Pedido',
  RESERVATION: 'Reserva',
  QUOTE: 'Cotización',
};

export function RequestCard({
  request,
  actions,
  showCustomer = false,
  showMerchant = true,
  showDriver = false,
  compact = false,
}: {
  request: ServiceRequest;
  actions?: ReactNode;
  showCustomer?: boolean;
  showMerchant?: boolean;
  showDriver?: boolean;
  compact?: boolean;
}) {
  return (
    <article className="yupper-card rounded-card border border-slate-200/80 bg-white p-4 dark:border-white/10 dark:bg-ink-800/80 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-navy-900 dark:text-white">{request.reference}</span>
            <StatusBadge status={request.status} />
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              {typeLabels[request.type] ?? 'Solicitud'}
            </span>
          </div>
          <h3 className="mt-2 font-display text-base font-semibold text-navy-900 dark:text-white">
            {request.product?.name ?? 'Solicitud de servicio'}
          </h3>
        </div>
        <div className="text-right">
          <p className="font-display text-lg font-bold text-navy-900 dark:text-white">
            {formatCurrency(request.total)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">{formatDate(request.createdAt, true)}</p>
        </div>
      </div>

      <div className={compact ? 'mt-3 space-y-1.5' : 'mt-4 grid gap-2 sm:grid-cols-2'}>
        {showMerchant && request.merchant && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Store className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{request.merchant.name}</span>
          </p>
        )}
        {request.product && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Package className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{request.product.name}</span>
          </p>
        )}
        {request.address && (
          <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400 sm:col-span-2">
            <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span className="line-clamp-2">{request.address}</span>
          </p>
        )}
        {showCustomer && request.customer && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <UserRound className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">
              {request.customer.firstName} {request.customer.lastName}
            </span>
          </p>
        )}
        {showCustomer && request.customer?.phone && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Phone className="size-3.5 shrink-0" aria-hidden />
            <a href={`tel:${request.customer.phone}`} className="hover:underline">
              {request.customer.phone}
            </a>
          </p>
        )}
        {showDriver && request.driver && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <UserRound className="size-3.5 shrink-0" aria-hidden />
            Repartidor: {request.driver.firstName} {request.driver.lastName}
          </p>
        )}
        <p className="flex items-center gap-1.5 text-xs text-slate-400">
          <CalendarClock className="size-3.5 shrink-0" aria-hidden />
          Actualizada {formatDate(request.updatedAt, true)}
        </p>
      </div>

      {request.notes && (
        <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-500 dark:bg-white/5 dark:text-slate-400">
          {request.notes}
        </p>
      )}

      {actions && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
          {actions}
        </div>
      )}
    </article>
  );
}
