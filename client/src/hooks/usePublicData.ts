import { useQuery } from '@tanstack/react-query';
import { api, queryString } from '@/lib/api';
import { fallbackContent, fallbackServices } from '@/lib/fallbacks';
import { isDemoModeEnabled } from '@/lib/demo';
import { publicServiceStatus } from '@/lib/serviceAvailability';
import type { Category, MerchantSummary, NewsPost, ServiceFeature, SiteContent } from '@/lib/types';

export function useServices() {
  const query = useQuery({
    queryKey: ['public', 'services'],
    queryFn: () => api.get<{ services: ServiceFeature[] }>('/public/services'),
    staleTime: 5 * 60_000,
  });
  const source = query.data?.services ?? (isDemoModeEnabled() ? fallbackServices : []);
  const services = [...new Map(source.map((service) => [service.slug, service])).values()].map((service) => ({
    ...service,
    status: publicServiceStatus(service),
  }));
  return { ...query, services };
}

export function useContent() {
  const query = useQuery({
    queryKey: ['public', 'content'],
    queryFn: () => api.get<{ content: SiteContent }>('/public/content'),
    staleTime: 5 * 60_000,
  });
  return {
    ...query,
    content: query.data?.content ?? (isDemoModeEnabled() ? fallbackContent : {}),
  };
}

export function useNews(params: { page?: number; pageSize?: number; category?: string } = {}) {
  return useQuery({
    queryKey: ['public', 'news', params],
    queryFn: () =>
      api.get<{ posts: NewsPost[]; meta: { page: number; pageSize: number; total: number; pages: number } }>(
        `/public/news${queryString(params)}`,
      ),
    staleTime: 60_000,
  });
}

export function useNewsPost(slug: string | undefined) {
  return useQuery({
    queryKey: ['public', 'news', slug],
    queryFn: () => api.get<{ post: NewsPost }>(`/public/news/${slug}`),
    enabled: Boolean(slug),
  });
}

export function usePublicMerchants(params: { page?: number; pageSize?: number; search?: string; category?: string }) {
  return useQuery({
    queryKey: ['public', 'merchants', params],
    queryFn: () =>
      api.get<{
        merchants: MerchantSummary[];
        meta: { page: number; pageSize: number; total: number; pages: number };
      }>(`/public/merchants${queryString(params)}`),
    staleTime: 60_000,
  });
}

export function usePublicCategories() {
  return useQuery({
    queryKey: ['public', 'categories'],
    queryFn: () => api.get<{ categories: Category[] }>('/public/categories'),
    staleTime: 5 * 60_000,
  });
}

export function useNotifications(enabled = true, pageSize = 8) {
  return useQuery({
    queryKey: ['notifications', pageSize],
    queryFn: () =>
      api.get<{
        notifications: import('@/lib/types').Notification[];
        unread: number;
        meta: { page: number; pageSize: number; total: number };
      }>(`/account/notifications${queryString({ pageSize })}`),
    enabled,
    refetchInterval: 60_000,
  });
}
