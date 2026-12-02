import type { ServiceFeature, ServiceStatus } from './types';

export function publicServiceStatus(service: Pick<ServiceFeature, 'slug' | 'status'>): ServiceStatus {
  if (service.slug === 'delivery') return 'ACTIVE';
  return service.status === 'ACTIVE' ? 'COMING_SOON' : service.status;
}
