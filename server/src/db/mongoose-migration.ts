import {
  Connection,
  Model,
  Schema,
  Types,
} from 'mongoose';
import type { Db, Document as MongoDocument } from 'mongodb';

export const legacyCollectionNames = [
  'users',
  'passwordResetTokens',
  'merchants',
  'categories',
  'services',
  'products',
  'serviceRequests',
  'notifications',
  'newsPosts',
  'siteContent',
  'contactMessages',
  'activityLogs',
] as const;

export const sourceCollectionNames: Record<LegacyCollectionName, string> = {
  users: 'users',
  passwordResetTokens: 'password_reset_tokens',
  merchants: 'merchants',
  categories: 'categories',
  services: 'services',
  products: 'products',
  serviceRequests: 'service_requests',
  notifications: 'notifications',
  newsPosts: 'news_posts',
  siteContent: 'site_content',
  contactMessages: 'contact_messages',
  activityLogs: 'activity_logs',
};

export type LegacyCollectionName = (typeof legacyCollectionNames)[number];
export type LegacySourceDocument = MongoDocument & { _id: string };
export type LegacyCollections = Record<LegacyCollectionName, LegacySourceDocument[]>;

export interface MigrationDocument {
  legacyId: string;
  [key: string]: unknown;
}

export type ConvertedCollections = Record<LegacyCollectionName, MigrationDocument[]>;
export type MigrationModels = Record<LegacyCollectionName, Model<MigrationDocument>>;

interface StagingDatabase {
  listCollections(
    filter?: Record<string, unknown>,
    options?: { nameOnly?: boolean },
  ): { hasNext(): Promise<boolean>; toArray(): Promise<Array<{ name: string }>> };
  dropCollection(name: string): Promise<boolean>;
}

const modelDefinitions: Record<LegacyCollectionName, {
  modelName: string;
  targetCollection: string;
  fields: Record<string, unknown>;
}> = {
  users: {
    modelName: 'YupperMigrationUser',
    targetCollection: 'users_mongoose_stage',
    fields: {
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      passwordHash: { type: String, default: null },
      googleSubject: { type: String, default: null },
      firstName: { type: String, required: true, minlength: 2, maxlength: 60 },
      lastName: { type: String, required: true, minlength: 2, maxlength: 60 },
      phone: { type: String },
      role: { type: String, required: true, enum: ['ADMIN', 'EDITOR', 'CUSTOMER', 'DRIVER', 'MERCHANT'] },
      status: { type: String, required: true, enum: ['ACTIVE', 'PENDING', 'SUSPENDED'] },
      avatarUrl: { type: String },
      isAvailable: { type: Boolean },
      tokenVersion: { type: Number, required: true, min: 0 },
      lastLoginAt: { type: Date },
    },
  },
  passwordResetTokens: {
    modelName: 'YupperMigrationPasswordResetToken',
    targetCollection: 'password_reset_tokens_mongoose_stage',
    fields: {
      userId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationUser', required: true },
      tokenHash: { type: String, required: true },
      expiresAt: { type: Date, required: true },
      usedAt: { type: Date, default: null },
    },
  },
  merchants: {
    modelName: 'YupperMigrationMerchant',
    targetCollection: 'merchants_mongoose_stage',
    fields: {
      ownerId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationUser', required: true },
      name: { type: String, required: true, minlength: 2, maxlength: 100 },
      slug: { type: String, required: true, unique: true },
      description: { type: String },
      category: { type: String, required: true },
      address: { type: String },
      phone: { type: String },
      logoUrl: { type: String },
      coverUrl: { type: String },
      status: { type: String, required: true, enum: ['PENDING', 'APPROVED', 'SUSPENDED'] },
      isOpen: { type: Boolean },
    },
  },
  categories: {
    modelName: 'YupperMigrationCategory',
    targetCollection: 'categories_mongoose_stage',
    fields: {
      name: { type: String, required: true, minlength: 1, unique: true },
      slug: { type: String, required: true, unique: true },
      description: { type: String },
      icon: { type: String },
      active: { type: Boolean, required: true },
    },
  },
  services: {
    modelName: 'YupperMigrationService',
    targetCollection: 'services_mongoose_stage',
    fields: {
      name: { type: String, required: true },
      slug: { type: String, required: true, unique: true },
      shortDescription: { type: String, required: true },
      description: { type: String, required: true },
      icon: { type: String },
      status: { type: String, required: true },
      sortOrder: { type: Number, required: true },
      features: { type: String, required: true },
    },
  },
  products: {
    modelName: 'YupperMigrationProduct',
    targetCollection: 'products_mongoose_stage',
    fields: {
      merchantId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationMerchant', required: true },
      categoryId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationCategory', default: null },
      name: { type: String, required: true, minlength: 2, maxlength: 120 },
      description: { type: String },
      price: { type: Number, required: true, min: 0 },
      imageUrl: { type: String },
      available: { type: Boolean },
    },
  },
  serviceRequests: {
    modelName: 'YupperMigrationServiceRequest',
    targetCollection: 'service_requests_mongoose_stage',
    fields: {
      reference: { type: String, required: true, unique: true },
      type: { type: String, required: true },
      status: {
        type: String,
        required: true,
        enum: ['PENDING', 'ACCEPTED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
      },
      customerId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationUser', required: true },
      merchantId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationMerchant', default: null },
      driverId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationUser', default: null },
      productId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationProduct', default: null },
      address: { type: String },
      notes: { type: String },
      total: { type: Number, min: 0, default: null },
    },
  },
  notifications: {
    modelName: 'YupperMigrationNotification',
    targetCollection: 'notifications_mongoose_stage',
    fields: {
      userId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationUser', required: true },
      title: { type: String, required: true },
      body: { type: String, required: true },
      type: { type: String, required: true },
      link: { type: String },
      read: { type: Boolean, required: true },
    },
  },
  newsPosts: {
    modelName: 'YupperMigrationNewsPost',
    targetCollection: 'news_posts_mongoose_stage',
    fields: {
      title: { type: String, required: true },
      slug: { type: String, required: true, unique: true },
      excerpt: { type: String, required: true },
      body: { type: String, required: true },
      category: { type: String, required: true },
      status: { type: String, required: true, enum: ['DRAFT', 'PUBLISHED'] },
      publishedAt: { type: Date },
      authorId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationUser', default: null },
    },
  },
  siteContent: {
    modelName: 'YupperMigrationSiteContent',
    targetCollection: 'site_content_mongoose_stage',
    fields: {
      key: { type: String, required: true, unique: true },
      value: { type: String, required: true },
    },
  },
  contactMessages: {
    modelName: 'YupperMigrationContactMessage',
    targetCollection: 'contact_messages_mongoose_stage',
    fields: {
      name: { type: String, required: true, minlength: 2, maxlength: 80 },
      email: { type: String, required: true },
      subject: { type: String, required: true, minlength: 3, maxlength: 120 },
      message: { type: String, required: true, minlength: 10, maxlength: 4000 },
      status: { type: String, required: true, enum: ['NEW', 'READ', 'ARCHIVED'] },
    },
  },
  activityLogs: {
    modelName: 'YupperMigrationActivityLog',
    targetCollection: 'activity_logs_mongoose_stage',
    fields: {
      actorId: { type: Schema.Types.ObjectId, ref: 'YupperMigrationUser', default: null },
      action: { type: String, required: true },
      entity: { type: String, required: true },
      entityId: { type: String, default: null },
      meta: { type: String, default: null },
      ip: { type: String, default: null },
    },
  },
};

const indexes: Partial<Record<LegacyCollectionName, Array<[
  Record<string, 1 | -1>,
  { unique?: boolean; expireAfterSeconds?: number },
]>>> = {
  users: [[{ role: 1, status: 1 }, {}]],
  merchants: [
    [{ ownerId: 1 }, { unique: true }],
    [{ status: 1, category: 1 }, {}],
  ],
  products: [
    [{ merchantId: 1, available: 1 }, {}],
    [{ categoryId: 1 }, {}],
  ],
  serviceRequests: [
    [{ status: 1, createdAt: -1 }, {}],
    [{ customerId: 1, createdAt: -1 }, {}],
    [{ merchantId: 1, createdAt: -1 }, {}],
    [{ driverId: 1, createdAt: -1 }, {}],
  ],
  notifications: [[{ userId: 1, read: 1, createdAt: -1 }, {}]],
  passwordResetTokens: [
    [{ tokenHash: 1 }, { unique: true }],
    [{ expiresAt: 1 }, { expireAfterSeconds: 0 }],
    [{ userId: 1 }, {}],
  ],
  newsPosts: [[{ status: 1, publishedAt: -1 }, {}]],
  contactMessages: [[{ status: 1, createdAt: -1 }, {}]],
  activityLogs: [
    [{ createdAt: -1 }, {}],
    [{ actorId: 1, createdAt: -1 }, {}],
  ],
};

const references: Partial<Record<LegacyCollectionName, Record<string, {
  target: LegacyCollectionName;
  nullable: boolean;
}>>> = {
  passwordResetTokens: { userId: { target: 'users', nullable: false } },
  merchants: { ownerId: { target: 'users', nullable: false } },
  products: {
    merchantId: { target: 'merchants', nullable: false },
    categoryId: { target: 'categories', nullable: true },
  },
  serviceRequests: {
    customerId: { target: 'users', nullable: false },
    merchantId: { target: 'merchants', nullable: true },
    driverId: { target: 'users', nullable: true },
    productId: { target: 'products', nullable: true },
  },
  notifications: { userId: { target: 'users', nullable: false } },
  newsPosts: { authorId: { target: 'users', nullable: true } },
  activityLogs: { actorId: { target: 'users', nullable: true } },
};

export function createMigrationModels(connection: Connection): MigrationModels {
  return Object.fromEntries(
    legacyCollectionNames.map((name) => {
      const { modelName, targetCollection, fields } = modelDefinitions[name];
      const schema = new Schema(
        {
          legacyId: { type: String, required: true, unique: true },
          createdAt: { type: Date, required: true },
          updatedAt: { type: Date },
          ...fields,
        },
        { collection: targetCollection, strict: false, versionKey: false },
      );
      for (const [keys, options] of indexes[name] ?? []) {
        schema.index(keys, options);
      }
      return [name, connection.models[modelName]
        ?? connection.model<MigrationDocument>(modelName, schema, targetCollection)];
    }),
  ) as MigrationModels;
}

export function convertLegacyCollections(source: LegacyCollections): ConvertedCollections {
  const ids = Object.fromEntries(
    legacyCollectionNames.map((name) => {
      const idMap = new Map<string, Types.ObjectId>();
      for (const document of source[name]) {
        if (!document._id || idMap.has(document._id)) {
          throw new Error(`ID de origen vacío o duplicado en ${name}.`);
        }
        idMap.set(document._id, new Types.ObjectId());
      }
      return [name, idMap];
    }),
  ) as Record<LegacyCollectionName, Map<string, Types.ObjectId>>;

  return Object.fromEntries(
    legacyCollectionNames.map((name) => [
      name,
      source[name].map((document) => {
        const _id = ids[name].get(document._id);
        if (!_id) throw new Error(`No se pudo asignar ObjectId para ${name}.`);
        const converted: Record<string, unknown> = {
          ...document,
          _id,
          legacyId: document._id,
        };
        for (const [field, reference] of Object.entries(references[name] ?? {})) {
          const legacyReference = document[field];
          if (legacyReference === null || legacyReference === undefined) {
            if (!reference.nullable && legacyReference == null) {
              throw new Error(`Falta la referencia obligatoria ${name}.${field} en ${document._id}.`);
            }
            converted[field] = legacyReference ?? null;
            continue;
          }
          if (typeof legacyReference !== 'string') {
            throw new Error(`Referencia inválida en ${name}.${field} para ${document._id}.`);
          }
          const mappedReference = ids[reference.target].get(legacyReference);
          if (!mappedReference) {
            throw new Error(
              `Referencia sin correspondencia: ${name}.${field} apunta a ${reference.target}/${legacyReference}.`,
            );
          }
          converted[field] = mappedReference;
        }
        return converted as MigrationDocument;
      }),
    ]),
  ) as ConvertedCollections;
}

export function stagedCollectionNames(): string[] {
  return legacyCollectionNames.map((name) => modelDefinitions[name].targetCollection);
}

export async function rehearseLegacyMigration(
  source: Db,
  target: Connection,
): Promise<Record<LegacyCollectionName, number>> {
  const targetDb = target.db;
  if (!targetDb) throw new Error('La conexión Mongoose de destino no tiene una base seleccionada.');
  if (target.name === source.databaseName) {
    throw new Error('El origen y el destino de staging deben ser bases diferentes.');
  }
  if (!/_mongoose_stage(?:_test)?$/.test(target.name)) {
    throw new Error('La base de destino debe terminar en _mongoose_stage o _mongoose_stage_test.');
  }
  if ((await targetDb.listCollections({}, { nameOnly: true }).toArray()).length > 0) {
    throw new Error('La base de staging debe estar vacía; no se sobrescribió ningún dato.');
  }

  const legacy = {} as LegacyCollections;
  for (const name of legacyCollectionNames) {
    const documents = await source.collection(sourceCollectionNames[name]).find().toArray();
    const legacyDocuments: LegacySourceDocument[] = [];
    for (const document of documents) {
      if (typeof document._id !== 'string') {
        throw new Error(`La colección ${sourceCollectionNames[name]} contiene IDs que no son texto.`);
      }
      legacyDocuments.push({ ...document, _id: document._id });
    }
    legacy[name] = legacyDocuments;
  }
  const converted = convertLegacyCollections(legacy);
  const models = createMigrationModels(target);

  try {
    for (const name of legacyCollectionNames) await models[name].init();
    for (const name of legacyCollectionNames) {
      if (converted[name].length > 0) await models[name].insertMany(converted[name]);
    }

    const counts = {} as Record<LegacyCollectionName, number>;
    for (const name of legacyCollectionNames) {
      counts[name] = await models[name].countDocuments();
      if (counts[name] !== legacy[name].length) {
        throw new Error(`La verificación de conteo falló para ${sourceCollectionNames[name]}.`);
      }
    }
    return counts;
  } catch (error) {
    try {
      await dropStagedCollections(targetDb);
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Falló la migración de ensayo y también su limpieza automática.',
      );
    }
    throw error;
  }
}

export async function rollbackMongooseStage(target: Connection): Promise<void> {
  if (!target.db) throw new Error('La conexión Mongoose de destino no tiene una base seleccionada.');
  if (!/_mongoose_stage(?:_test)?$/.test(target.name)) {
    throw new Error('La reversión solo se permite para bases de staging Mongoose.');
  }
  await dropStagedCollections(target.db);
}

async function dropStagedCollections(db: StagingDatabase): Promise<void> {
  for (const name of stagedCollectionNames()) {
    if (await db.listCollections({ name }, { nameOnly: true }).hasNext()) {
      await db.dropCollection(name);
    }
  }
}
