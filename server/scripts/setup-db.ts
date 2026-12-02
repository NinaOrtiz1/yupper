import { assertProvisioningAllowed } from '../src/config/database-operations';
import { env } from '../src/config/env';
import { closeDatabase, connectDatabase, provisionDatabase } from '../src/db';
import { safeErrorDetails } from '../src/lib/safe-error';

async function main(): Promise<void> {
  assertProvisioningAllowed(
    env.NODE_ENV,
    process.env.YUPPER_ALLOW_PRODUCTION_DB_PROVISIONING,
    process.argv.includes('--confirm-production-yupper-ddl'),
  );
  try {
    const collections = await connectDatabase();
    await provisionDatabase();
    console.log(`MongoDB conectado; ${Object.keys(collections).length} colecciones aprovisionadas.`);
  } finally {
    await closeDatabase();
  }
}

main().catch((error: unknown) => {
  console.error('No fue posible configurar MongoDB.', safeErrorDetails(error));
  process.exitCode = 1;
});
