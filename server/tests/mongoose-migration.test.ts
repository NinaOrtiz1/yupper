import { MongoClient } from 'mongodb';
import { createConnection, Types } from 'mongoose';
import { describe, expect, it } from 'vitest';
import {
  convertLegacyCollections,
  createMigrationModels,
  legacyCollectionNames,
  rehearseLegacyMigration,
  rollbackMongooseStage,
  sourceCollectionNames,
  type LegacyCollections,
} from '../src/db/mongoose-migration';

function emptyLegacyCollections(): LegacyCollections {
  return {
    users: [],
    passwordResetTokens: [],
    merchants: [],
    categories: [],
    services: [],
    products: [],
    serviceRequests: [],
    notifications: [],
    newsPosts: [],
    siteContent: [],
    contactMessages: [],
    activityLogs: [],
  };
}

function legacyFixture(): LegacyCollections {
  const source = emptyLegacyCollections();
  const createdAt = new Date('2026-01-01T00:00:00.000Z');
  source.users.push({
    _id: 'user-legacy-id',
    email: 'cliente@yupper.test',
    firstName: 'Cliente',
    lastName: 'Prueba',
    role: 'CUSTOMER',
    status: 'ACTIVE',
    tokenVersion: 0,
    createdAt,
  });
  source.categories.push({
    _id: 'category-legacy-id',
    name: 'Comida',
    slug: 'comida',
    active: true,
    createdAt,
  });
  source.merchants.push({
    _id: 'merchant-legacy-id',
    ownerId: 'user-legacy-id',
    name: 'Comercio',
    slug: 'comercio',
    category: 'Comida',
    status: 'APPROVED',
    createdAt,
  });
  source.products.push({
    _id: 'product-legacy-id',
    merchantId: 'merchant-legacy-id',
    categoryId: 'category-legacy-id',
    name: 'Producto',
    price: 42,
    createdAt,
  });
  source.serviceRequests.push({
    _id: 'request-legacy-id',
    reference: 'YUP-123',
    type: 'PRODUCT',
    status: 'PENDING',
    customerId: 'user-legacy-id',
    merchantId: 'merchant-legacy-id',
    driverId: null,
    productId: 'product-legacy-id',
    total: 42,
    createdAt,
  });
  return source;
}

describe('Mongoose migration preparation', () => {
  it('preserves legacy IDs while mapping known references to ObjectIds', () => {
    const converted = convertLegacyCollections(legacyFixture());
    const ids = new Map(
      legacyCollectionNames.flatMap((collection) =>
        converted[collection].map((document) => [document.legacyId, document._id] as const),
      ),
    );
    const product = converted.products[0];
    const request = converted.serviceRequests[0];

    expect(product.legacyId).toBe('product-legacy-id');
    expect(product._id).toBeInstanceOf(Types.ObjectId);
    expect(product.merchantId).toEqual(ids.get('merchant-legacy-id'));
    expect(product.categoryId).toEqual(ids.get('category-legacy-id'));
    expect(request.customerId).toEqual(ids.get('user-legacy-id'));
    expect(request.merchantId).toEqual(ids.get('merchant-legacy-id'));
    expect(request.productId).toEqual(ids.get('product-legacy-id'));
    expect(request.driverId).toBeNull();
  });

  it('rejects broken references instead of producing dangling ObjectIds', () => {
    const source = emptyLegacyCollections();
    source.merchants.push({
      _id: 'merchant-legacy-id',
      ownerId: 'missing-user',
      name: 'Comercio',
      slug: 'comercio',
      category: 'Comida',
      status: 'PENDING',
      createdAt: new Date(),
    });

    expect(() => convertLegacyCollections(source)).toThrow(
      'Referencia sin correspondencia: merchants.ownerId apunta a users/missing-user.',
    );
  });

  it('declares ObjectId references in the staged Mongoose schemas', async () => {
    const connection = createConnection();
    try {
      const models = createMigrationModels(connection);
      expect(models.products.schema.path('merchantId').instance).toBe('ObjectId');
      expect(models.products.schema.path('merchantId').options.ref).toBe('YupperMigrationMerchant');
      expect(models.serviceRequests.schema.path('customerId').instance).toBe('ObjectId');
      expect(models.users.schema.path('legacyId').options.unique).toBe(true);
    } finally {
      await connection.close();
    }
  });

  it('writes and verifies a migration rehearsal in an isolated MongoDB database', async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('Las pruebas requieren MONGODB_URI temporal.');
    const sourceClient = new MongoClient(uri);
    await sourceClient.connect();
    const sourceDb = sourceClient.db('yupper_migration_source_test');
    const target = await createConnection(uri, { dbName: 'yupper_mongoose_stage_test' }).asPromise();

    try {
      await sourceDb.dropDatabase();
      const fixture = legacyFixture();
      for (const collectionName of legacyCollectionNames) {
        const documents = fixture[collectionName];
        if (documents.length > 0) {
          await sourceDb.collection(sourceCollectionNames[collectionName]).insertMany(documents);
        }
      }

      const counts = await rehearseLegacyMigration(sourceDb, target);
      const models = createMigrationModels(target);
      const storedProduct = await models.products.findOne({ legacyId: 'product-legacy-id' }).lean();
      const storedMerchant = await models.merchants.findOne({ legacyId: 'merchant-legacy-id' }).lean();
      const storedRequest = await models.serviceRequests.findOne({ legacyId: 'request-legacy-id' }).lean();

      expect(counts.users).toBe(1);
      expect(await models.users.countDocuments()).toBe(1);
      expect(await models.products.countDocuments()).toBe(1);
      expect(storedProduct?._id).toBeInstanceOf(Types.ObjectId);
      expect(storedProduct?.merchantId).toEqual(storedMerchant?._id);
      expect(storedRequest?.productId).toEqual(storedProduct?._id);
      expect(storedRequest?.customerId).toEqual((await models.users.findOne())?._id);
      await rollbackMongooseStage(target);
      expect(await models.products.countDocuments()).toBe(0);
      expect(await sourceDb.collection('products').countDocuments()).toBe(1);
    } finally {
      await sourceDb.dropDatabase();
      await target.dropDatabase();
      await target.close();
      await sourceClient.close();
    }
  });
});
