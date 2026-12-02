import fs from 'node:fs';
import app from './app';
import { env } from './config/env';
import { closeDatabase, connectDatabase } from './db';
import { safeErrorDetails } from './lib/safe-error';

async function bootstrap() {
  fs.mkdirSync(env.uploadDir, { recursive: true });
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    console.log(`YUPPER API escuchando en http://localhost:${env.PORT}`);
    console.log(`Origen permitido: ${env.CLIENT_URL}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} recibido. Cerrando YUPPER API...`);
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch(async (error) => {
  console.error('No fue posible iniciar YUPPER API', safeErrorDetails(error));
  await closeDatabase();
  process.exit(1);
});
