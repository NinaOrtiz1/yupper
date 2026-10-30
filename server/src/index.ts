import fs from 'node:fs';
import app from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';

async function bootstrap() {
  fs.mkdirSync(env.uploadDir, { recursive: true });

  const server = app.listen(env.PORT, () => {
    console.log(`YUPPER API escuchando en http://localhost:${env.PORT}`);
    console.log(`Origen permitido: ${env.CLIENT_URL}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} recibido. Cerrando YUPPER API...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch(async (error) => {
  console.error('No fue posible iniciar YUPPER API', error);
  await prisma.$disconnect();
  process.exit(1);
});
