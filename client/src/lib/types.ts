export type Role = 'CUSTOMER' | 'DRIVER' | 'MERCHANT' | 'EDITOR' | 'ADMIN';

export interface MerchantSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  address: string | null;
  phone?: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  isOpen: boolean;
  status?: string;
  _count?: { products: number; requests?: number };
  owner?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: Role;
  status: string;
  avatarUrl: string | null;
  isAvailable?: boolean;
  createdAt?: string;
  lastLoginAt?: string | null;
  merchant?: MerchantSummary | null;
}

export interface Product {
  id: string;
  merchantId?: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
  categoryId?: string | null;
  category?: { id: string; name: string } | null;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  active: boolean;
  _count?: { products: number };
}

export type ServiceStatus = 'ACTIVE' | 'COMING_SOON' | 'IN_DEVELOPMENT' | 'DISABLED';

export interface ServiceFeature {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  icon: string | null;
  status: ServiceStatus;
  sortOrder: number;
  features: string[];
  category?: string;
  route?: string;
  roles?: Role[];
}

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body?: string;
  category: string;
  status?: string;
  publishedAt: string | null;
  createdAt?: string;
  author?: { firstName: string; lastName: string } | null;
}

export type RequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface ServiceRequest {
  id: string;
  reference: string;
  type: string;
  status: RequestStatus;
  address: string | null;
  notes: string | null;
  total: number | null;
  createdAt: string;
  updatedAt: string;
  merchant?: MerchantSummary | null;
  product?: Pick<Product, 'id' | 'name' | 'price' | 'imageUrl'> | null;
  customer?: { firstName: string; lastName: string; email?: string; phone?: string | null } | null;
  driver?: { id?: string; firstName: string; lastName: string; phone?: string | null } | null;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface Paginated<T> {
  meta: { page: number; pageSize: number; total: number; pages?: number };
  [key: string]: T[] | { page: number; pageSize: number; total: number; pages?: number };
}

export interface ContentPayload {
  title?: string;
  text?: string;
  intro?: string;
  items?: Array<string | { title: string; text: string }>;
  note?: string;
  pendingApproval?: boolean;
  compatibility?: string[];
  email?: string;
  phone?: string;
  address?: string;
  social?: string[];
}

export interface ContentValueItem {
  title: string;
  text: string;
}

export interface SiteContent {
  about?: {
    title?: string;
    intro?: string;
    note?: string;
    pendingApproval?: boolean;
  };
  mission?: {
    title?: string;
    text?: string;
    note?: string;
    pendingApproval?: boolean;
  };
  vision?: {
    title?: string;
    text?: string;
    note?: string;
    pendingApproval?: boolean;
  };
  values?: {
    title?: string;
    items?: ContentValueItem[];
    note?: string;
    pendingApproval?: boolean;
  };
  whyYupper?: {
    title?: string;
    items?: string[];
    note?: string;
    pendingApproval?: boolean;
  };
  download?: {
    title?: string;
    compatibility?: string[];
    note?: string;
    pendingApproval?: boolean;
  };
  contact?: {
    email?: string;
    phone?: string;
    address?: string;
    social?: string[];
    note?: string;
    pendingApproval?: boolean;
  };
}

export interface AdminStats {
  usersByRole: Record<string, number>;
  merchantsByStatus: Record<string, number>;
  requestsByStatus: Record<string, number>;
  products: number;
  newContacts: number;
  publishedNews: number;
}
