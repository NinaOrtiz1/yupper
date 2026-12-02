export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(value: string | null | undefined, withTime = false): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date);
}

export function formatRelative(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const diff = date.getTime() - Date.now();
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (abs < minute) return 'Ahora';
  if (abs < hour) return rtf.format(Math.round(diff / minute), 'minute');
  if (abs < day) return rtf.format(Math.round(diff / hour), 'hour');
  if (abs < 30 * day) return rtf.format(Math.round(diff / day), 'day');
  return formatDate(value);
}

export function initials(firstName?: string, lastName?: string): string {
  return `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase() || 'Y';
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: 'Pendiente',
    ACCEPTED: 'Aceptada',
    ASSIGNED: 'Asignada',
    IN_PROGRESS: 'En curso',
    COMPLETED: 'Completada',
    CANCELLED: 'Cancelada',
    ACTIVE: 'Activo',
    SUSPENDED: 'Suspendido',
    APPROVED: 'Aprobado',
    DRAFT: 'Borrador',
    PUBLISHED: 'Publicado',
    NEW: 'Nuevo',
    READ: 'Leído',
    ARCHIVED: 'Archivado',
    COMING_SOON: 'Próximamente',
    IN_DEVELOPMENT: 'En desarrollo',
    DISABLED: 'Deshabilitado',
  };
  return labels[status] ?? 'Estado desconocido';
}

export function statusTone(status: string): 'neutral' | 'success' | 'warning' | 'danger' | 'info' {
  if (['COMPLETED', 'ACTIVE', 'APPROVED', 'PUBLISHED'].includes(status)) return 'success';
  if (['PENDING', 'DRAFT', 'NEW', 'COMING_SOON', 'IN_DEVELOPMENT'].includes(status)) return 'warning';
  if (['CANCELLED', 'SUSPENDED', 'DISABLED'].includes(status)) return 'danger';
  if (['ACCEPTED', 'ASSIGNED', 'IN_PROGRESS', 'READ'].includes(status)) return 'info';
  return 'neutral';
}

export function humanRole(role: string): string {
  return (
    {
      CUSTOMER: 'Cliente',
      DRIVER: 'Repartidor',
      MERCHANT: 'Comercio',
      EDITOR: 'Editor',
      ADMIN: 'Administrador',
    }[role] ?? 'Rol no reconocido'
  );
}

export function truncate(value: string, length = 120): string {
  return value.length > length ? `${value.slice(0, length).trimEnd()}…` : value;
}
