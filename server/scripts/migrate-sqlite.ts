import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assertMigrationAllowed } from '../src/config/database-operations';
import { env } from '../src/config/env';
import { closeDatabase, connectDatabase, provisionDatabase, withTransaction } from '../src/db';
import type { BaseDocument, Collections } from '../src/db/models';
import { safeErrorDetails } from '../src/lib/safe-error';

const tables = [
  ['User', 'users'],
  ['PasswordResetToken', 'passwordResetTokens'],
  ['Merchant', 'merchants'],
  ['Category', 'categories'],
  ['Service', 'services'],
  ['Product', 'products'],
  ['ServiceRequest', 'serviceRequests'],
  ['Notification', 'notifications'],
  ['NewsPost', 'newsPosts'],
  ['SiteContent', 'siteContent'],
  ['ContactMessage', 'contactMessages'],
  ['ActivityLog', 'activityLogs'],
] as const satisfies ReadonlyArray<readonly [string, keyof Collections]>;

const dateFields: Record<string, readonly string[]> = {
  User: ['createdAt', 'updatedAt', 'lastLoginAt'],
  PasswordResetToken: ['expiresAt', 'usedAt', 'createdAt'],
  Merchant: ['createdAt', 'updatedAt'],
  Category: ['createdAt', 'updatedAt'],
  Service: ['createdAt', 'updatedAt'],
  Product: ['createdAt', 'updatedAt'],
  ServiceRequest: ['createdAt', 'updatedAt'],
  Notification: ['createdAt'],
  NewsPost: ['publishedAt', 'createdAt', 'updatedAt'],
  SiteContent: ['updatedAt'],
  ContactMessage: ['createdAt', 'updatedAt'],
  ActivityLog: ['createdAt'],
};

const booleanFields: Record<string, readonly string[]> = {
  User: ['isAvailable'],
  Merchant: ['isOpen'],
  Category: ['active'],
  Product: ['available'],
  Notification: ['read'],
};

function assertRecord(value: unknown): asserts value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('La exportación SQLite contiene un registro inválido.');
  }
}

function convertRows(value: unknown, table: string): BaseDocument[] {
  if (!Array.isArray(value)) throw new Error(`La tabla ${table} no está presente en la exportación.`);
  return value.map((row) => {
    assertRecord(row);
    const converted: Record<string, unknown> = { ...row };
    const id = converted.id;
    if (typeof id !== 'string' || id.length === 0) {
      throw new Error(`La tabla ${table} contiene un registro sin identificador.`);
    }
    converted._id = id;
    delete converted.id;

    for (const field of dateFields[table] ?? []) {
      const current = converted[field];
      if (current === null || current === undefined) continue;
      if (typeof current !== 'string' || Number.isNaN(Date.parse(current))) {
        throw new Error(`La fecha ${field} de ${table} no es válida.`);
      }
      converted[field] = new Date(current);
    }
    for (const field of booleanFields[table] ?? []) {
      if (converted[field] !== undefined) converted[field] = Boolean(converted[field]);
    }
    return converted as BaseDocument;
  });
}

function getCollection(collections: Collections, name: keyof Collections) {
  return collections[name];
}

async function main(): Promise<void> {
  assertMigrationAllowed(env.NODE_ENV);
  const projectRoot = path.resolve(__dirname, '..', '..');
  const source = path.resolve(process.argv[2] ?? path.join(projectRoot, 'prisma', 'dev.db'));
  const backupDirectory = path.join(projectRoot, 'backups');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = path.join(backupDirectory, `yupper-sqlite-${stamp}.db`);
  const exportFile = path.join(os.tmpdir(), `yupper-sqlite-${process.pid}.json`);
  const exporter = path.join(__dirname, 'export-sqlite.py');
  const python = process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');

  const exportProcess = spawnSync(python, [exporter, source, backup, exportFile], { encoding: 'utf8' });
  if (exportProcess.error) throw new Error(`No fue posible ejecutar Python: ${exportProcess.error.message}`);
  if (exportProcess.status !== 0) {
    throw new Error(`No fue posible respaldar SQLite: ${exportProcess.stderr.trim()}`);
  }
  if (exportProcess.stdout.trim()) console.log(exportProcess.stdout.trim());

  try {
    const fileContents: unknown = JSON.parse(fs.readFileSync(exportFile, 'utf8'));
    assertRecord(fileContents);
    const rows = new Map(tables.map(([table]) => [table, convertRows(fileContents[table], table)]));
    await provisionDatabase();
    const collections = await connectDatabase();
    const counts = await Promise.all(tables.map(([, name]) => getCollection(collections, name).countDocuments()));
    if (counts.some((count) => count > 0)) {
      throw new Error('La base MongoDB de destino no está vacía. No se modificó ningún documento.');
    }

    await withTransaction(async (target, session) => {
      for (const [table, collectionName] of tables) {
        const documents = rows.get(table) ?? [];
        if (documents.length) {
          await getCollection(target, collectionName).insertMany(documents, { session, ordered: true });
        }
      }
    });

    const verification = await Promise.all(
      tables.map(([, name]) => getCollection(collections, name).countDocuments()),
    );
    const mismatches = tables.flatMap(([table, name], index) => {
      const expected = rows.get(table)?.length ?? 0;
      return expected === verification[index] ? [] : [`${name}: esperado ${expected}, importado ${verification[index]}`];
    });
    if (mismatches.length) throw new Error(`Falló la verificación de la migración: ${mismatches.join('; ')}.`);
    console.log(`Migración completada: ${tables.length} colecciones verificadas. Respaldo: ${backup}`);
  } finally {
    if (fs.existsSync(exportFile)) fs.unlinkSync(exportFile);
    await closeDatabase();
  }
}

main().catch((error: unknown) => {
  console.error('No fue posible migrar SQLite a MongoDB.', safeErrorDetails(error));
  process.exitCode = 1;
});
