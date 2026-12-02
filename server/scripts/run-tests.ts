import { spawn } from 'node:child_process';
import path from 'node:path';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { safeErrorDetails } from '../src/lib/safe-error';

function runVitest(vitestCli: string, cwd: string, env: NodeJS.ProcessEnv): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [vitestCli, 'run'], {
      cwd,
      env,
      stdio: 'inherit',
    });

    child.once('error', reject);
    child.once('close', (code) => resolve(code ?? 1));
  });
}

async function main(): Promise<void> {
  const replicaSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });

  try {
    const vitestCli = require.resolve('vitest/vitest.mjs');
    const testEnvironment = {
      ...process.env,
      NODE_ENV: 'test',
      MONGODB_URI: replicaSet.getUri('yupper_test'),
      MONGODB_DATABASE: 'yupper_test',
      JWT_SECRET: 'test-secret-sufficently-long-for-tests',
    };
    delete testEnvironment.MONGODB_USERNAME;
    delete testEnvironment.MONGODB_PASSWORD;
    delete testEnvironment.MONGODB_CLUSTER;
    delete testEnvironment.GOOGLE_CLIENT_ID;
    process.exitCode = await runVitest(vitestCli, path.resolve(__dirname, '..'), testEnvironment);
  } finally {
    await replicaSet.stop();
  }
}

main().catch((error: unknown) => {
  console.error('No fue posible ejecutar las pruebas con MongoDB.', safeErrorDetails(error));
  process.exitCode = 1;
});
