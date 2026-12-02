import type { Collection, Db, Document } from 'mongodb';
import { randomUUID } from 'node:crypto';

export interface BaseDocument extends Document {
  _id: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface UserDocument extends BaseDocument {
  email: string;
  passwordHash: string | null;
  googleSubject?: string | null;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: 'ADMIN' | 'EDITOR' | 'CUSTOMER' | 'DRIVER' | 'MERCHANT';
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  avatarUrl: string | null;
  isAvailable: boolean;
  tokenVersion: number;
  lastLoginAt: Date | null;
}

export interface MerchantDocument extends BaseDocument {
  ownerId: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  address: string | null;
  phone: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  status: 'PENDING' | 'APPROVED' | 'SUSPENDED';
  isOpen: boolean;
}

export interface CategoryDocument extends BaseDocument {
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  active: boolean;
}

export interface ServiceDocument extends BaseDocument {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  icon: string | null;
  status: string;
  sortOrder: number;
  features: string;
}

export interface ProductDocument extends BaseDocument {
  merchantId: string;
  categoryId: string | null;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
}

export interface ServiceRequestDocument extends BaseDocument {
  reference: string;
  type: string;
  status: 'PENDING' | 'ACCEPTED' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  customerId: string;
  merchantId: string | null;
  driverId: string | null;
  productId: string | null;
  address: string | null;
  notes: string | null;
  total: number | null;
}

export interface NotificationDocument extends BaseDocument {
  userId: string;
  title: string;
  body: string;
  type: string;
  link: string | null;
  read: boolean;
}

export interface PasswordResetTokenDocument extends BaseDocument {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}

export interface NewsPostDocument extends BaseDocument {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  status: 'DRAFT' | 'PUBLISHED';
  publishedAt: Date | null;
  authorId: string | null;
}

export interface SiteContentDocument extends BaseDocument {
  key: string;
  value: string;
}

export interface ContactMessageDocument extends BaseDocument {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'NEW' | 'READ' | 'ARCHIVED';
}

export interface ActivityLogDocument extends BaseDocument {
  actorId: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  meta: string | null;
  ip: string | null;
}

export interface Collections {
  users: Collection<UserDocument>;
  passwordResetTokens: Collection<PasswordResetTokenDocument>;
  merchants: Collection<MerchantDocument>;
  categories: Collection<CategoryDocument>;
  services: Collection<ServiceDocument>;
  products: Collection<ProductDocument>;
  serviceRequests: Collection<ServiceRequestDocument>;
  notifications: Collection<NotificationDocument>;
  newsPosts: Collection<NewsPostDocument>;
  siteContent: Collection<SiteContentDocument>;
  contactMessages: Collection<ContactMessageDocument>;
  activityLogs: Collection<ActivityLogDocument>;
}

export function collectionsFor(db: Db): Collections {
  return {
    users: db.collection<UserDocument>('users'),
    passwordResetTokens: db.collection<PasswordResetTokenDocument>('password_reset_tokens'),
    merchants: db.collection<MerchantDocument>('merchants'),
    categories: db.collection<CategoryDocument>('categories'),
    services: db.collection<ServiceDocument>('services'),
    products: db.collection<ProductDocument>('products'),
    serviceRequests: db.collection<ServiceRequestDocument>('service_requests'),
    notifications: db.collection<NotificationDocument>('notifications'),
    newsPosts: db.collection<NewsPostDocument>('news_posts'),
    siteContent: db.collection<SiteContentDocument>('site_content'),
    contactMessages: db.collection<ContactMessageDocument>('contact_messages'),
    activityLogs: db.collection<ActivityLogDocument>('activity_logs'),
  };
}

type SerializedDocument<T extends { _id: string }> = {
  [K in keyof T as K extends '_id' ? never : K]: T[K];
} & { id: string };

export function serializeDocument<T extends { _id: string }>(document: T): SerializedDocument<T> {
  const { _id, ...fields } = document;
  return Object.assign(fields, { id: _id }) as unknown as SerializedDocument<T>;
}

export function newDocumentId(): string {
  return randomUUID();
}

export function timestamps(): Pick<BaseDocument, 'createdAt' | 'updatedAt'> {
  const now = new Date();
  return { createdAt: now, updatedAt: now };
}
