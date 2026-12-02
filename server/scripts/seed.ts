import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { assertSeedAllowed } from '../src/config/database-operations';
import { env } from '../src/config/env';
import { closeDatabase, connectDatabase, provisionDatabase } from '../src/db';
import { newDocumentId, timestamps } from '../src/db/models';
import { safeErrorDetails } from '../src/lib/safe-error';

const adminSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(12).max(72),
});

async function main(): Promise<void> {
  assertSeedAllowed(env.NODE_ENV);

  const parsed = adminSchema.safeParse({
    email: process.env.SEED_ADMIN_EMAIL,
    password: process.env.SEED_ADMIN_PASSWORD,
  });
  if (!parsed.success) {
    throw new Error(
      'Configura SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD (12 a 72 caracteres) en server/.env antes de crear el administrador.',
    );
  }

  try {
    const collections = await connectDatabase();
    await provisionDatabase();
    const existing = await collections.users.findOne({ email: parsed.data.email });
    if (existing) {
      if (existing.role !== 'ADMIN') {
        throw new Error('El correo configurado ya pertenece a un usuario que no es administrador.');
      }
      console.log('El administrador ya existe; no se modificaron usuarios ni otros datos.');
      return;
    }

    await collections.users.insertOne({
      _id: newDocumentId(),
      email: parsed.data.email,
      passwordHash: await bcrypt.hash(parsed.data.password, 12),
      firstName: 'Administrador',
      lastName: 'YUPPER',
      phone: null,
      role: 'ADMIN',
      status: 'ACTIVE',
      avatarUrl: null,
      isAvailable: false,
      tokenVersion: 0,
      lastLoginAt: null,
      ...timestamps(),
    });
    console.log('Administrador creado. No se generaron comercios, productos ni usuarios de demostración.');
  } finally {
    await closeDatabase();
  }
}

main().catch((error: unknown) => {
  console.error('No fue posible preparar el administrador inicial.', safeErrorDetails(error));
  process.exitCode = 1;
});
