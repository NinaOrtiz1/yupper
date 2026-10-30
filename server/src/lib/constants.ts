export const ROLES = ['CUSTOMER', 'DRIVER', 'MERCHANT', 'EDITOR', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];

export const USER_STATUSES = ['ACTIVE', 'PENDING', 'SUSPENDED'] as const;
export const MERCHANT_STATUSES = ['PENDING', 'APPROVED', 'SUSPENDED'] as const;

export const REQUEST_STATUSES = [
  'PENDING',
  'ACCEPTED',
  'ASSIGNED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  PENDING: 'Pendiente',
  ACCEPTED: 'Aceptada',
  ASSIGNED: 'Asignada',
  IN_PROGRESS: 'En curso',
  COMPLETED: 'Completada',
  CANCELLED: 'Cancelada',
};

export const CONTENT_KEYS = [
  'mission',
  'vision',
  'values',
  'about',
  'whyYupper',
  'download',
  'contact',
] as const;
