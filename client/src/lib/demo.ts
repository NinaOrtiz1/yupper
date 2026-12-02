import type { Product, Category, MerchantSummary, Notification, NewsPost, ServiceRequest, User } from './types';
import { fallbackContent, fallbackServices } from './fallbacks';

export const DEMO_STORAGE_KEY = 'yupper-demo-session';

export const demoCredentials: Record<string, string> = {
  'admin123@gmail.com': 'demo-admin-123',
  'editor@yupper.local': 'demo-editor-123',
  'customer@yupper.local': 'demo-customer-123',
  'driver@yupper.local': 'demo-driver-123',
  'merchant@yupper.local': 'demo-merchant-123',
};

const demoUsers: Record<string, User> = {
  'admin123@gmail.com': {
    id: 'demo-admin',
    email: 'admin123@gmail.com',
    firstName: 'Admin',
    lastName: 'YUPPER',
    phone: '+34 600 000 001',
    role: 'ADMIN',
    status: 'ACTIVE',
    avatarUrl: null,
    isAvailable: true,
    createdAt: '2024-01-15T09:00:00.000Z',
    lastLoginAt: new Date().toISOString(),
  },
  'editor@yupper.local': {
    id: 'demo-editor',
    email: 'editor@yupper.local',
    firstName: 'Editor',
    lastName: 'Demo',
    phone: '+34 600 000 002',
    role: 'EDITOR',
    status: 'ACTIVE',
    avatarUrl: null,
    isAvailable: true,
    createdAt: '2024-01-18T09:00:00.000Z',
    lastLoginAt: new Date().toISOString(),
  },
  'customer@yupper.local': {
    id: 'demo-customer',
    email: 'customer@yupper.local',
    firstName: 'Cliente',
    lastName: 'Demo',
    phone: '+34 600 000 003',
    role: 'CUSTOMER',
    status: 'ACTIVE',
    avatarUrl: null,
    isAvailable: false,
    createdAt: '2024-02-01T09:00:00.000Z',
    lastLoginAt: new Date().toISOString(),
  },
  'driver@yupper.local': {
    id: 'demo-driver',
    email: 'driver@yupper.local',
    firstName: 'Repartidor',
    lastName: 'Demo',
    phone: '+34 600 000 004',
    role: 'DRIVER',
    status: 'ACTIVE',
    avatarUrl: null,
    isAvailable: true,
    createdAt: '2024-02-08T09:00:00.000Z',
    lastLoginAt: new Date().toISOString(),
  },
  'merchant@yupper.local': {
    id: 'demo-merchant',
    email: 'merchant@yupper.local',
    firstName: 'Comercio',
    lastName: 'Demo',
    phone: '+34 600 000 005',
    role: 'MERCHANT',
    status: 'ACTIVE',
    avatarUrl: null,
    isAvailable: true,
    createdAt: '2024-02-12T09:00:00.000Z',
    lastLoginAt: new Date().toISOString(),
  },
};

export function isDemoModeEnabled() {
  return import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true';
}

export function getStoredDemoUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function saveDemoSession(user: User) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(user));
  }
}

export function clearDemoSession() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
  }
}

const categories: Category[] = [
  { id: 'cat-1', name: 'Restaurantes', slug: 'restaurantes', description: 'Comida y bebida.', icon: 'utensils', active: true },
  { id: 'cat-2', name: 'Mercados', slug: 'mercados', description: 'Compras del día.', icon: 'shopping-basket', active: true },
  { id: 'cat-3', name: 'Farmacias', slug: 'farmacias', description: 'Salud y cuidado.', icon: 'cross', active: true },
  { id: 'cat-4', name: 'Servicios', slug: 'servicios', description: 'Servicios para el hogar.', icon: 'wrench', active: true },
  { id: 'cat-5', name: 'Movilidad', slug: 'movilidad', description: 'Traslados y entregas.', icon: 'car', active: true },
];

const demoMerchants: MerchantSummary[] = [
  { id: 'm-1', name: 'Mercado Verde', slug: 'mercado-verde', description: 'Compra fresca y rápida.', category: 'Mercados', address: 'Calle Mayor 12', phone: '+34 600 111 111', logoUrl: null, coverUrl: null, isOpen: true, status: 'APPROVED', _count: { products: 7 }, owner: { id: 'demo-merchant', email: 'merchant@yupper.local', firstName: 'Comercio', lastName: 'Demo', status: 'ACTIVE' } },
  { id: 'm-2', name: 'La Bodega', slug: 'la-bodega', description: 'Bebidas y aperitivos.', category: 'Restaurantes', address: 'Avenida Central 45', phone: '+34 600 111 222', logoUrl: null, coverUrl: null, isOpen: true, status: 'APPROVED', _count: { products: 5 }, owner: { id: 'demo-merchant', email: 'merchant@yupper.local', firstName: 'Comercio', lastName: 'Demo', status: 'ACTIVE' } },
  { id: 'm-3', name: 'RideFlow', slug: 'rideflow', description: 'Flota de movilidad local.', category: 'Movilidad', address: 'Plaza del Sol 8', phone: '+34 600 111 333', logoUrl: null, coverUrl: null, isOpen: true, status: 'APPROVED', _count: { products: 4 }, owner: { id: 'demo-merchant', email: 'merchant@yupper.local', firstName: 'Comercio', lastName: 'Demo', status: 'ACTIVE' } },
];

const demoProducts: Product[] = [
  { id: 'p-1', merchantId: 'm-1', name: 'Pack de frutas', description: 'Selección de temporada.', price: 12.5, imageUrl: null, available: true, categoryId: 'cat-2', category: { id: 'cat-2', name: 'Mercados' } },
  { id: 'p-2', merchantId: 'm-2', name: 'Combo de café', description: 'Café + bollería.', price: 6.5, imageUrl: null, available: true, categoryId: 'cat-1', category: { id: 'cat-1', name: 'Restaurantes' } },
  { id: 'p-3', merchantId: 'm-3', name: 'Viaje urbano', description: 'Traslado dentro del centro.', price: 9.9, imageUrl: null, available: true, categoryId: 'cat-5', category: { id: 'cat-5', name: 'Movilidad' } },
];

const demoRequests: ServiceRequest[] = [
  { id: 'req-1', reference: 'YUP-1001', type: 'ORDER', status: 'PENDING', address: 'Calle Mayor 12', notes: 'Necesito entrega rápida.', total: 18.5, createdAt: '2026-10-10T10:00:00.000Z', updatedAt: '2026-10-10T10:00:00.000Z', merchant: demoMerchants[0], product: demoProducts[0], customer: { firstName: 'Cliente', lastName: 'Demo', email: 'customer@yupper.local' } },
  { id: 'req-2', reference: 'YUP-1002', type: 'RIDE', status: 'ASSIGNED', address: 'Plaza del Sol 8', notes: 'Recogida a las 18:00.', total: 9.9, createdAt: '2026-10-12T12:00:00.000Z', updatedAt: '2026-10-12T12:10:00.000Z', merchant: demoMerchants[2], product: demoProducts[2], customer: { firstName: 'Cliente', lastName: 'Demo', email: 'customer@yupper.local' }, driver: { id: 'demo-driver', firstName: 'Repartidor', lastName: 'Demo' } },
  { id: 'req-3', reference: 'YUP-1003', type: 'ORDER', status: 'COMPLETED', address: 'Avenida Central 45', notes: 'Pedido finalizado.', total: 16.2, createdAt: '2026-10-15T19:00:00.000Z', updatedAt: '2026-10-15T19:30:00.000Z', merchant: demoMerchants[1], product: demoProducts[1], customer: { firstName: 'Cliente', lastName: 'Demo', email: 'customer@yupper.local' } },
];

const demoNotifications: Notification[] = [
  { id: 'n-1', title: 'Solicitud aceptada', body: 'Tu compra en Mercado Verde ya está en preparación.', type: 'SUCCESS', link: '/app/solicitudes', read: false, createdAt: '2026-10-29T09:00:00.000Z' },
  { id: 'n-2', title: 'Cambio de estado', body: 'La solicitud asignada ya tiene repartidor confirmado.', type: 'INFO', link: '/app/conductor', read: true, createdAt: '2026-10-28T18:30:00.000Z' },
  { id: 'n-3', title: 'Actualización del comercio', body: 'Tu catálogo se ha actualizado con nuevos productos', type: 'INFO', link: '/app/negocio/productos', read: false, createdAt: '2026-10-27T12:15:00.000Z' },
];

const demoNews: NewsPost[] = [
  { id: 'news-1', title: 'Novedad de YUPPER', slug: 'novedad-yupper', excerpt: 'Nueva experiencia para comercios y clientes.', body: 'Contenido de ejemplo en modo demostración.', category: 'Novedades', publishedAt: '2026-10-20T10:00:00.000Z', author: { firstName: 'Admin', lastName: 'YUPPER' } },
  { id: 'news-2', title: 'Mejoras en movilidad', slug: 'mejoras-movilidad', excerpt: 'Repartos y rutas más rápidas.', body: 'Contenido de ejemplo en modo demostración.', category: 'Movilidad', publishedAt: '2026-10-24T11:00:00.000Z', author: { firstName: 'Editor', lastName: 'Demo' } },
];

export function getDemoUserByEmail(email: string) {
  return demoUsers[email.trim().toLowerCase()] ?? null;
}

function normalizePath(path: string) {
  return path.split('?')[0].replace(/\/$/, '');
}

export function demoRequest<T>(path: string, options: { method?: string; body?: unknown } = {}): T {
  const method = options.method ?? 'GET';
  const cleanPath = normalizePath(path);
  const jsonBody = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;

  if (cleanPath === '/auth/login' && method === 'POST') {
    const payload = (jsonBody ?? {}) as { email?: string; password?: string };
    const email = payload.email?.trim().toLowerCase();
    const password = payload.password ?? '';
    const user = getDemoUserByEmail(email ?? '');
    const expected = demoCredentials[email ?? ''] ?? '';

    if (!user || password !== expected) {
      throw Object.assign(new Error('Correo o contraseña incorrectos.'), { status: 401, code: 'INVALID_CREDENTIALS' });
    }

    saveDemoSession(user);
    return { user } as T;
  }

  if (cleanPath === '/auth/me') {
    const user = getStoredDemoUser();
    if (!user) {
      throw Object.assign(new Error('No hay sesión activa.'), { status: 401, code: 'UNAUTHORIZED' });
    }
    return { user } as T;
  }

  if (cleanPath === '/auth/logout') {
    clearDemoSession();
    return { ok: true } as T;
  }

  if (cleanPath === '/auth/profile' && method === 'PATCH') {
    const user = getStoredDemoUser();
    if (!user) throw Object.assign(new Error('No autorizado.'), { status: 401, code: 'UNAUTHORIZED' });
    const payload = (jsonBody ?? {}) as Partial<User>;
    const nextUser = { ...user, ...payload };
    saveDemoSession(nextUser);
    return { user: nextUser } as T;
  }

  if (cleanPath === '/auth/password' && method === 'PATCH') {
    return { ok: true } as T;
  }

  if (cleanPath === '/public/services') return { services: fallbackServices } as T;
  if (cleanPath === '/public/content') return { content: fallbackContent } as T;
  if (cleanPath === '/public/categories') return { categories } as T;
  if (cleanPath === '/public/news') return { posts: demoNews, meta: { page: 1, pageSize: 10, total: demoNews.length, pages: 1 } } as T;
  if (cleanPath.startsWith('/public/news/')) return { post: demoNews[0] } as T;
  if (cleanPath === '/public/merchants') return { merchants: demoMerchants, meta: { page: 1, pageSize: 10, total: demoMerchants.length, pages: 1 } } as T;

  if (cleanPath === '/account/notifications') {
    return { notifications: demoNotifications, unread: demoNotifications.filter((item) => !item.read).length, meta: { page: 1, pageSize: demoNotifications.length, total: demoNotifications.length } } as T;
  }

  if (cleanPath === '/customer/overview') {
    return {
      stats: { activeCount: 2, completedCount: 1, unread: 1, totalRequests: 3 },
      recentRequests: demoRequests.slice(0, 2),
      recommended: demoMerchants,
    } as T;
  }

  if (cleanPath === '/customer/requests') return { requests: demoRequests, meta: { page: 1, pageSize: 10, total: demoRequests.length, pages: 1 } } as T;
  if (cleanPath === '/driver/overview') {
    return {
      stats: { activeCount: 1, completedCount: 2, unread: 1, totalRequests: 3 },
      recentRequests: demoRequests.filter((request) => request.driver?.id === 'demo-driver'),
      available: demoRequests.slice(0, 2),
    } as T;
  }
  if (cleanPath === '/driver/requests') return { requests: demoRequests.filter((request) => request.driver?.id === 'demo-driver' || request.status === 'PENDING'), meta: { page: 1, pageSize: 10, total: 2, pages: 1 } } as T;
  if (cleanPath === '/driver/history') return { requests: demoRequests.filter((request) => request.status === 'COMPLETED' || request.status === 'ASSIGNED'), meta: { page: 1, pageSize: 10, total: 2, pages: 1 } } as T;
  if (cleanPath === '/merchant/overview') {
    return {
      stats: { activeProducts: 3, totalRequests: 2, pendingRequests: 1, monthlySales: 124.5 },
      recentRequests: demoRequests.slice(0, 2),
      products: demoProducts,
    } as T;
  }
  if (cleanPath === '/merchant/products') return { products: demoProducts, categories } as T;
  if (cleanPath === '/merchant/requests') return { requests: demoRequests, meta: { page: 1, pageSize: 10, total: demoRequests.length, pages: 1 } } as T;
  if (cleanPath === '/merchant/profile') return { merchant: demoMerchants[0] } as T;

  if (cleanPath === '/admin/stats') {
    return {
      stats: {
        usersByRole: { ADMIN: 1, EDITOR: 1, CUSTOMER: 8, DRIVER: 5, MERCHANT: 4 },
        merchantsByStatus: { APPROVED: 4, PENDING: 1 },
        requestsByStatus: { PENDING: 2, ACCEPTED: 1, ASSIGNED: 1, COMPLETED: 3, CANCELLED: 1 },
        products: demoProducts.length,
        newContacts: 3,
        publishedNews: demoNews.length,
      },
      recentLogs: [
        { id: 'log-1', action: 'LOGIN', entity: 'User', createdAt: '2026-10-29T10:00:00.000Z', actor: { firstName: 'Admin', lastName: 'YUPPER', email: 'admin123@gmail.com' } },
        { id: 'log-2', action: 'APPROVE_MERCHANT', entity: 'Merchant', createdAt: '2026-10-28T18:00:00.000Z', actor: { firstName: 'Admin', lastName: 'YUPPER', email: 'admin123@gmail.com' } },
      ],
      recentRequests: demoRequests,
    } as T;
  }
  if (cleanPath === '/admin/users') return { users: Object.values(demoUsers), meta: { page: 1, pageSize: 10, total: 5, pages: 1 } } as T;
  if (cleanPath === '/admin/merchants') return { merchants: demoMerchants, meta: { page: 1, pageSize: 10, total: demoMerchants.length, pages: 1 } } as T;
  if (cleanPath === '/admin/requests') return { requests: demoRequests, meta: { page: 1, pageSize: 10, total: demoRequests.length, pages: 1 } } as T;
  if (cleanPath === '/admin/contacts') return { contacts: [], meta: { page: 1, pageSize: 10, total: 0, pages: 1 } } as T;
  if (cleanPath === '/admin/logs') return { logs: [], meta: { page: 1, pageSize: 10, total: 0, pages: 1 } } as T;
  if (cleanPath === '/admin/categories') return { categories } as T;
  if (cleanPath === '/admin/news') return { posts: demoNews, meta: { page: 1, pageSize: 10, total: demoNews.length, pages: 1 } } as T;
  if (cleanPath === '/admin/content') return { content: fallbackContent } as T;

  if (method === 'GET') {
    return { ok: true, data: [] } as T;
  }
  return { ok: true } as T;
}
