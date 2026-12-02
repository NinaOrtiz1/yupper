import { MongoClient, type Db, type Document } from 'mongodb';
import { env } from '../config/env';
import { collectionsFor, type Collections } from './models';

const globalForMongo = globalThis as typeof globalThis & {
  mongoClient?: MongoClient;
  mongoDatabase?: Db;
  mongoCollections?: Collections;
};

const client = globalForMongo.mongoClient ?? new MongoClient(env.MONGODB_URI);

if (process.env.NODE_ENV !== 'production') {
  globalForMongo.mongoClient = client;
}

let connection: Promise<Collections> | undefined;

const collectionValidators: Array<{ name: string; validator: Document }> = [
  {
    name: 'users',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'email', 'passwordHash', 'firstName', 'lastName', 'role', 'status', 'tokenVersion'],
        properties: {
          _id: { bsonType: 'string' },
          email: { bsonType: 'string', pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' },
          passwordHash: { bsonType: ['string', 'null'] },
          googleSubject: { bsonType: 'string' },
          firstName: { bsonType: 'string', minLength: 2, maxLength: 60 },
          lastName: { bsonType: 'string', minLength: 2, maxLength: 60 },
          role: { enum: ['ADMIN', 'EDITOR', 'CUSTOMER', 'DRIVER', 'MERCHANT'] },
          status: { enum: ['ACTIVE', 'PENDING', 'SUSPENDED'] },
          tokenVersion: { bsonType: ['int', 'long'], minimum: 0 },
        },
      },
    },
  },
  {
    name: 'merchants',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'ownerId', 'name', 'slug', 'category', 'status'],
        properties: {
          _id: { bsonType: 'string' },
          ownerId: { bsonType: 'string' },
          name: { bsonType: 'string', minLength: 2, maxLength: 100 },
          slug: { bsonType: 'string' },
          category: { bsonType: 'string' },
          status: { enum: ['PENDING', 'APPROVED', 'SUSPENDED'] },
        },
      },
    },
  },
  {
    name: 'service_requests',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'reference', 'type', 'status', 'customerId'],
        properties: {
          _id: { bsonType: 'string' },
          reference: { bsonType: 'string' },
          type: { bsonType: 'string' },
          status: { enum: ['PENDING', 'ACCEPTED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] },
          customerId: { bsonType: 'string' },
          total: { bsonType: ['double', 'int', 'long', 'decimal', 'null'], minimum: 0 },
        },
      },
    },
  },
  {
    name: 'products',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'merchantId', 'name', 'price'],
        properties: {
          _id: { bsonType: 'string' },
          merchantId: { bsonType: 'string' },
          name: { bsonType: 'string', minLength: 2, maxLength: 120 },
          price: { bsonType: ['double', 'int', 'long', 'decimal'], minimum: 0 },
        },
      },
    },
  },
  {
    name: 'password_reset_tokens',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'userId', 'tokenHash', 'expiresAt', 'createdAt'],
        properties: {
          _id: { bsonType: 'string' },
          userId: { bsonType: 'string' },
          tokenHash: { bsonType: 'string' },
          expiresAt: { bsonType: 'date' },
          usedAt: { bsonType: ['date', 'null'] },
          createdAt: { bsonType: 'date' },
        },
      },
    },
  },
  {
    name: 'categories',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'name', 'slug', 'active'],
        properties: {
          _id: { bsonType: 'string' },
          name: { bsonType: 'string', minLength: 1 },
          slug: { bsonType: 'string', minLength: 1 },
          active: { bsonType: 'bool' },
        },
      },
    },
  },
  {
    name: 'services',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'name', 'slug', 'shortDescription', 'description', 'status', 'sortOrder', 'features'],
        properties: {
          _id: { bsonType: 'string' },
          name: { bsonType: 'string', minLength: 1 },
          slug: { bsonType: 'string', minLength: 1 },
          shortDescription: { bsonType: 'string' },
          description: { bsonType: 'string' },
          status: { bsonType: 'string' },
          sortOrder: { bsonType: ['int', 'long'] },
          features: { bsonType: 'string' },
        },
      },
    },
  },
  {
    name: 'notifications',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'userId', 'title', 'body', 'type', 'read', 'createdAt'],
        properties: {
          _id: { bsonType: 'string' },
          userId: { bsonType: 'string' },
          title: { bsonType: 'string', minLength: 1 },
          body: { bsonType: 'string', minLength: 1 },
          type: { bsonType: 'string' },
          read: { bsonType: 'bool' },
          createdAt: { bsonType: 'date' },
        },
      },
    },
  },
  {
    name: 'news_posts',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'title', 'slug', 'excerpt', 'body', 'category', 'status'],
        properties: {
          _id: { bsonType: 'string' },
          title: { bsonType: 'string', minLength: 1 },
          slug: { bsonType: 'string', minLength: 1 },
          excerpt: { bsonType: 'string' },
          body: { bsonType: 'string' },
          category: { bsonType: 'string' },
          status: { enum: ['DRAFT', 'PUBLISHED'] },
          publishedAt: { bsonType: ['date', 'null'] },
          authorId: { bsonType: ['string', 'null'] },
        },
      },
    },
  },
  {
    name: 'site_content',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'key', 'value', 'updatedAt'],
        properties: {
          _id: { bsonType: 'string' },
          key: { bsonType: 'string', minLength: 1 },
          value: { bsonType: 'string' },
          updatedAt: { bsonType: 'date' },
        },
      },
    },
  },
  {
    name: 'contact_messages',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'name', 'email', 'subject', 'message', 'status', 'createdAt', 'updatedAt'],
        properties: {
          _id: { bsonType: 'string' },
          name: { bsonType: 'string', minLength: 2, maxLength: 80 },
          email: { bsonType: 'string', pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' },
          subject: { bsonType: 'string', minLength: 3, maxLength: 120 },
          message: { bsonType: 'string', minLength: 10, maxLength: 4000 },
          status: { enum: ['NEW', 'READ', 'ARCHIVED'] },
          createdAt: { bsonType: 'date' },
          updatedAt: { bsonType: 'date' },
        },
      },
    },
  },
  {
    name: 'activity_logs',
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['_id', 'action', 'entity', 'createdAt'],
        properties: {
          _id: { bsonType: 'string' },
          actorId: { bsonType: ['string', 'null'] },
          action: { bsonType: 'string' },
          entity: { bsonType: 'string' },
          entityId: { bsonType: ['string', 'null'] },
          meta: { bsonType: ['string', 'null'] },
          ip: { bsonType: ['string', 'null'] },
          createdAt: { bsonType: 'date' },
        },
      },
    },
  },
];

const indexes: Array<{ collection: keyof Collections; keys: Record<string, 1 | -1>; options?: Record<string, unknown> }> = [
  { collection: 'users', keys: { email: 1 }, options: { unique: true } },
  { collection: 'users', keys: { googleSubject: 1 }, options: { unique: true, partialFilterExpression: { googleSubject: { $type: 'string' } } } },
  { collection: 'users', keys: { role: 1, status: 1 } },
  { collection: 'merchants', keys: { ownerId: 1 }, options: { unique: true } },
  { collection: 'merchants', keys: { slug: 1 }, options: { unique: true } },
  { collection: 'merchants', keys: { status: 1, category: 1 } },
  { collection: 'categories', keys: { name: 1 }, options: { unique: true } },
  { collection: 'categories', keys: { slug: 1 }, options: { unique: true } },
  { collection: 'services', keys: { slug: 1 }, options: { unique: true } },
  { collection: 'products', keys: { merchantId: 1, available: 1 } },
  { collection: 'products', keys: { categoryId: 1 } },
  { collection: 'serviceRequests', keys: { reference: 1 }, options: { unique: true } },
  { collection: 'serviceRequests', keys: { status: 1, createdAt: -1 } },
  { collection: 'serviceRequests', keys: { customerId: 1, createdAt: -1 } },
  { collection: 'serviceRequests', keys: { merchantId: 1, createdAt: -1 } },
  { collection: 'serviceRequests', keys: { driverId: 1, createdAt: -1 } },
  { collection: 'notifications', keys: { userId: 1, read: 1, createdAt: -1 } },
  { collection: 'passwordResetTokens', keys: { tokenHash: 1 }, options: { unique: true } },
  { collection: 'passwordResetTokens', keys: { expiresAt: 1 }, options: { expireAfterSeconds: 0 } },
  { collection: 'passwordResetTokens', keys: { userId: 1 } },
  { collection: 'newsPosts', keys: { slug: 1 }, options: { unique: true } },
  { collection: 'newsPosts', keys: { status: 1, publishedAt: -1 } },
  { collection: 'siteContent', keys: { key: 1 }, options: { unique: true } },
  { collection: 'contactMessages', keys: { status: 1, createdAt: -1 } },
  { collection: 'activityLogs', keys: { createdAt: -1 } },
  { collection: 'activityLogs', keys: { actorId: 1, createdAt: -1 } },
];

export async function connectDatabase(): Promise<Collections> {
  if (globalForMongo.mongoCollections) return globalForMongo.mongoCollections;
  if (!connection) {
    connection = (async () => {
      await client.connect();
      const db = client.db();
      const hello = await db.command({ hello: 1 });
      if (typeof hello.setName !== 'string' && hello.msg !== 'isdbgrid') {
        throw new Error('MongoDB requiere un replica set o clúster compatible para soportar escrituras transaccionales.');
      }

      const collections = collectionsFor(db);
      globalForMongo.mongoDatabase = db;
      globalForMongo.mongoCollections = collections;
      return collections;
    })().catch((error: unknown) => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}

export async function provisionDatabase(): Promise<void> {
  const collections = await connectDatabase();
  const db = globalForMongo.mongoDatabase;
  if (!db) throw new Error('MongoDB no está conectado para el aprovisionamiento.');

  for (const { name, validator } of collectionValidators) {
    const exists = await db.listCollections({ name }, { nameOnly: true }).hasNext();
    if (!exists) {
      await db.createCollection(name, { validator, validationLevel: 'strict', validationAction: 'error' });
    } else {
      await db.command({
        collMod: name,
        validator,
        validationLevel: 'strict',
        validationAction: 'error',
      });
    }
  }

  for (const { collection, keys, options } of indexes) {
    await collections[collection].createIndex(keys, options);
  }
}

export async function databaseCollections(): Promise<Collections> {
  if (globalForMongo.mongoCollections) return globalForMongo.mongoCollections;
  return connectDatabase();
}

export async function databaseHealth(): Promise<void> {
  const db = globalForMongo.mongoDatabase;
  if (!db) throw new Error('MongoDB todavía no está conectado.');
  await db.command({ ping: 1 });
}

export async function closeDatabase(): Promise<void> {
  connection = undefined;
  globalForMongo.mongoDatabase = undefined;
  globalForMongo.mongoCollections = undefined;
  await client.close();
}

export async function withTransaction<T>(
  operation: (collections: Collections, session: import('mongodb').ClientSession) => Promise<T>,
): Promise<T> {
  const collections = await databaseCollections();
  const session = client.startSession();
  try {
    let result!: T;
    let completed = false;
    await session.withTransaction(async () => {
      result = await operation(collections, session);
      completed = true;
    });
    if (!completed) throw new Error('La transacción no ejecutó la operación.');
    return result;
  } finally {
    await session.endSession();
  }
}

export async function createIndexesAndValidators(): Promise<void> {
  await provisionDatabase();
}
