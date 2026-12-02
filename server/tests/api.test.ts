import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoClient } from 'mongodb';
import app from '../src/app';
import { env } from '../src/config/env';
import { closeDatabase, connectDatabase, databaseCollections, provisionDatabase } from '../src/db';
import { newDocumentId, timestamps, type UserDocument } from '../src/db/models';

const customerEmail = 'prueba-cliente@yupper.test';
const merchantEmail = 'prueba-comercio@yupper.test';
const driverEmail = 'prueba-conductor@yupper.test';
const editorEmail = 'prueba-editor@yupper.test';
let password = 'Prueba2026!';

let merchantId = '';

async function cleanDatabase() {
  const collections = await databaseCollections();
  await Promise.all([
    collections.passwordResetTokens.deleteMany({}),
    collections.notifications.deleteMany({}),
    collections.activityLogs.deleteMany({}),
    collections.serviceRequests.deleteMany({}),
    collections.products.deleteMany({}),
    collections.merchants.deleteMany({}),
    collections.newsPosts.deleteMany({}),
    collections.siteContent.deleteMany({}),
    collections.contactMessages.deleteMany({}),
    collections.users.deleteMany({}),
    collections.categories.deleteMany({}),
    collections.services.deleteMany({}),
  ]);
}

async function createUser(
  email: string,
  firstName: string,
  role: UserDocument['role'],
  passwordHash: string,
): Promise<UserDocument> {
  const user: UserDocument = {
    _id: newDocumentId(),
    email,
    passwordHash,
    firstName,
    lastName: 'Prueba',
    phone: null,
    role,
    status: 'ACTIVE',
    avatarUrl: null,
    isAvailable: false,
    tokenVersion: 0,
    lastLoginAt: null,
    ...timestamps(),
  };
  await (await databaseCollections()).users.insertOne(user);
  return user;
}

beforeAll(async () => {
  await connectDatabase();
  const verificationClient = new MongoClient(env.MONGODB_URI);
  await verificationClient.connect();
  try {
    const collections = await verificationClient.db(env.MONGODB_DATABASE).listCollections().toArray();
    expect(collections).toHaveLength(0);
  } finally {
    await verificationClient.close();
  }
  await provisionDatabase();
  await cleanDatabase();
});

afterAll(async () => {
  await cleanDatabase();
  await closeDatabase();
});

describe.sequential('YUPPER API', () => {
  it('expone un endpoint de salud', async () => {
    const response = await request(app).get('/api/public/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.database).toBe('connected');

    const rootHealth = await request(app).get('/health');
    expect(rootHealth.status).toBe(200);
    expect(rootHealth.body.database).toBe('connected');
  });

  it('registra un cliente y crea una sesión válida', async () => {
    const agent = request.agent(app);
    const response = await agent.post('/api/auth/register').send({
      firstName: 'Cliente',
      lastName: 'Prueba',
      email: customerEmail,
      password,
      role: 'CUSTOMER',
      acceptTerms: true,
    });
    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe(customerEmail);
    expect(response.body.user.role).toBe('CUSTOMER');

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(customerEmail);

    const logout = await agent.post('/api/auth/logout');
    expect(logout.status).toBe(200);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('permite recuperar la contraseña en desarrollo con un token de un solo uso', async () => {
    const forgot = await request(app).post('/api/auth/forgot-password').send({ email: customerEmail });
    expect(forgot.status).toBe(200);
    expect(forgot.body.devResetToken).toBeTruthy();

    const reset = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body.devResetToken,
      password: 'NuevaPrueba2026!',
    });
    expect(reset.status).toBe(200);
    password = 'NuevaPrueba2026!';
    const reused = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body.devResetToken,
      password,
    });
    expect(reused.status).toBe(400);

    const concurrentForgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: customerEmail });
    expect(concurrentForgot.status).toBe(200);
    const concurrentPasswords = ['ConcurrentReset2026!', 'OtherReset2026!'];
    const concurrentResets = await Promise.all(
      concurrentPasswords.map((newPassword) =>
        request(app).post('/api/auth/reset-password').send({
          token: concurrentForgot.body.devResetToken,
          password: newPassword,
        }),
      ),
    );
    expect(concurrentResets.map((response) => response.status).sort()).toEqual([200, 400]);
    password = concurrentPasswords[concurrentResets.findIndex((response) => response.status === 200)];

    const login = await request(app).post('/api/auth/login').send({
      email: customerEmail,
      password,
    });
    expect(login.status).toBe(200);
  });

  it('rechaza correos duplicados y contraseñas débiles', async () => {
    const duplicate = await request(app).post('/api/auth/register').send({
      firstName: 'Otro',
      lastName: 'Cliente',
      email: customerEmail,
      password,
      role: 'CUSTOMER',
      acceptTerms: true,
    });
    expect(duplicate.status).toBe(409);

    const weak = await request(app).post('/api/auth/register').send({
      firstName: 'Otro',
      lastName: 'Cliente',
      email: 'debil@yupper.test',
      password: 'corta',
      role: 'CUSTOMER',
      acceptTerms: true,
    });
    expect(weak.status).toBe(422);
  });

  it('protege rutas y rechaza credenciales incorrectas', async () => {
    const anonymous = await request(app).get('/api/auth/me');
    expect(anonymous.status).toBe(401);

    const wrong = await request(app).post('/api/auth/login').send({
      email: customerEmail,
      password: 'Incorrecta2026!',
    });
    expect(wrong.status).toBe(401);

    const unknown = await request(app).post('/api/auth/login').send({
      email: 'desconocido@yupper.local',
      password: 'Incorrecta2026!',
    });
    expect(unknown.status).toBe(401);

    const login = await request.agent(app).post('/api/auth/login').send({
      email: customerEmail,
      password,
    });
    expect(login.status).toBe(200);
  });

  it('no habilita un acceso de Google sin credenciales de OAuth configuradas', async () => {
    const response = await request(app).post('/api/auth/google').send({
      credential: 'credencial-de-google-no-configurada',
    });
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('GOOGLE_NOT_CONFIGURED');
  });

  it('registra comercio, permite aprobación y CRUD real de productos', async () => {
    const agent = request.agent(app);
    const register = await agent.post('/api/auth/register').send({
      firstName: 'Comercio',
      lastName: 'Prueba',
      email: merchantEmail,
      password,
      role: 'MERCHANT',
      businessName: 'Comercio de Prueba',
      businessCategory: 'Servicios',
      acceptTerms: true,
    });
    expect(register.status).toBe(201);

    const collections = await databaseCollections();
    const merchant = await collections.merchants.findOne({ ownerId: register.body.user.id });
    expect(merchant).toBeTruthy();
    merchantId = merchant!._id;
    await collections.merchants.updateOne({ _id: merchantId }, { $set: { status: 'APPROVED' } });

    const create = await agent.post('/api/merchant/products').send({
      name: 'Producto de prueba',
      description: 'Creado por una prueba automatizada.',
      price: 10.5,
      available: true,
    });
    expect(create.status).toBe(201);
    expect(create.body.product.name).toBe('Producto de prueba');

    const list = await agent.get('/api/merchant/products');
    expect(list.status).toBe(200);
    expect(list.body.products).toHaveLength(1);

    const update = await agent
      .patch(`/api/merchant/products/${create.body.product.id}`)
      .send({ price: 12 });
    expect(update.status).toBe(200);
    expect(update.body.product.price).toBe(12);
  });

  it('requiere aprobación para conductores y limita los datos de solicitudes disponibles', async () => {
    const driver = request.agent(app);
    const register = await driver.post('/api/auth/register').send({
      firstName: 'Conductor',
      lastName: 'Prueba',
      email: driverEmail,
      password,
      role: 'DRIVER',
      acceptTerms: true,
    });
    expect(register.status).toBe(201);
    expect(register.body.user.status).toBe('PENDING');

    const pendingAccess = await driver.get('/api/driver/requests?scope=available');
    expect(pendingAccess.status).toBe(403);
    expect(pendingAccess.body.error.code).toBe('DRIVER_APPROVAL_REQUIRED');

    const collections = await databaseCollections();
    const customer = await collections.users.findOne({ email: customerEmail });
    expect(customer).toBeTruthy();
    const serviceRequest = {
        _id: newDocumentId(),
        reference: 'YP-PRIVACY-TEST',
        type: 'ORDER',
        status: 'PENDING' as const,
        customerId: customer!._id,
        merchantId: null,
        driverId: null,
        productId: null,
        address: 'Dirección privada de prueba',
        notes: 'Nota privada de prueba',
        total: null,
        ...timestamps(),
      };
    await collections.serviceRequests.insertOne(serviceRequest);
    await collections.users.updateOne({ email: driverEmail }, { $set: { status: 'ACTIVE' } });

    const available = await driver.get('/api/driver/requests?scope=available');
    expect(available.status).toBe(200);
    const visibleRequest = available.body.requests.find(
      (item: { id: string }) =>       item.id === serviceRequest._id,
    );
    expect(visibleRequest).toBeTruthy();
    expect(visibleRequest).not.toHaveProperty('address');
    expect(visibleRequest).not.toHaveProperty('notes');
    expect(visibleRequest).not.toHaveProperty('customerId');
    expect(visibleRequest).not.toHaveProperty('customer');
  });

  it('crea una solicitud y el comercio puede aceptarla', async () => {
    const customer = request.agent(app);
    await customer.post('/api/auth/login').send({ email: customerEmail, password });

    const create = await customer.post('/api/customer/requests').send({
      merchantId,
      type: 'ORDER',
      address: 'Punto de referencia de prueba',
      notes: 'Solicitud generada por test automatizado.',
    });
    expect(create.status).toBe(201);
    const requestId = create.body.request.id;

    const merchant = request.agent(app);
    await merchant.post('/api/auth/login').send({ email: merchantEmail, password });
    const accept = await merchant
      .patch(`/api/merchant/requests/${requestId}/status`)
      .send({ status: 'ACCEPTED' });
    expect(accept.status).toBe(200);
    expect(accept.body.request.status).toBe('ACCEPTED');

    const mine = await customer.get('/api/customer/requests');
    expect(mine.status).toBe(200);
    expect(mine.body.requests[0].status).toBe('ACCEPTED');
  });

  it('impide que un cliente acceda al panel administrativo', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send({ email: customerEmail, password });
    const response = await agent.get('/api/admin/stats');
    expect(response.status).toBe(403);
  });

  it('permite al administrador consultar estadísticas reales', async () => {
    const hash = await bcrypt.hash(password, 12);
    await createUser('prueba-admin@yupper.test', 'Admin', 'ADMIN', hash);
    const agent = request.agent(app);
    const login = await agent.post('/api/auth/login').send({
      email: 'prueba-admin@yupper.test',
      password,
    });
    expect(login.status).toBe(200);
    const stats = await agent.get('/api/admin/stats');
    expect(stats.status).toBe(200);
    expect(stats.body.stats).toBeTruthy();
    expect(stats.body.stats.products).toBeGreaterThanOrEqual(1);
  });

  it('otorga permisos de contenido al editor sin permitir acceso administrativo', async () => {
    const hash = await bcrypt.hash(password, 12);
    await createUser(editorEmail, 'Editor', 'EDITOR', hash);

    const agent = request.agent(app);
    const login = await agent.post('/api/auth/login').send({ email: editorEmail, password });
    expect(login.status).toBe(200);

    const content = await agent.get('/api/admin/content');
    expect(content.status).toBe(200);

    const stats = await agent.get('/api/admin/stats');
    expect(stats.status).toBe(403);
    expect(stats.body.error.code).toBe('FORBIDDEN');

    const customer = await (await databaseCollections()).users.findOne({ email: customerEmail });
    expect(customer).toBeTruthy();
    const roleUpdate = await agent.patch(`/api/admin/users/${customer!._id}`).send({ role: 'EDITOR' });
    expect(roleUpdate.status).toBe(403);
  });

  it('registra mensajes de contacto y los valida', async () => {
    const invalid = await request(app).post('/api/public/contact').send({
      name: 'A',
      email: 'no-es-correo',
      subject: 'X',
      message: 'corto',
    });
    expect(invalid.status).toBe(422);

    const valid = await request(app).post('/api/public/contact').send({
      name: 'Persona de prueba',
      email: 'contacto@yupper.test',
      subject: 'Consulta de prueba',
      message: 'Mensaje generado por la prueba automatizada de contacto.',
    });
    expect(valid.status).toBe(201);
  });
});
