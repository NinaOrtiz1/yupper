import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';
import { resolveMongoUri } from './mongodb-uri';

const localEnvPath = path.resolve(__dirname, '../../.env');
if (process.env.NODE_ENV === 'development') {
  dotenv.config({ path: localEnvPath });
} else if (!process.env.NODE_ENV && fs.existsSync(localEnvPath)) {
  const fileEnvironment = dotenv.parse(fs.readFileSync(localEnvPath)).NODE_ENV;
  if (fileEnvironment === 'development') dotenv.config({ path: localEnvPath });
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  MONGODB_URI: z.string().optional(),
  MONGODB_USERNAME: z.string().optional(),
  MONGODB_PASSWORD: z.string().optional(),
  MONGODB_CLUSTER: z.string().optional(),
  MONGODB_DATABASE: z.string().min(1),
  JWT_SECRET: z.string().min(24, 'JWT_SECRET debe tener al menos 24 caracteres'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  COOKIE_NAME: z.string().default('yupper_session'),
  SEED_ADMIN_EMAIL: z.string().email().optional(),
  SEED_ADMIN_PASSWORD: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().optional(),
  GOOGLE_PLAY_URL: z.string().optional().default(''),
  UPLOAD_DIR: z.string().optional(),
  MAX_UPLOAD_BYTES: z.coerce.number().int().positive().default(2 * 1024 * 1024),
  ADMIN_NOTIFICATION_EMAIL: z.string().email().optional(),
}).superRefine((data, ctx) => {
  try {
    resolveMongoUri(data, data.NODE_ENV);
  } catch (error) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['MONGODB_URI'],
      message: error instanceof Error ? error.message : 'Configuración de MongoDB inválida.',
    });
  }
  if (Boolean(data.SMTP_USER) !== Boolean(data.SMTP_PASS)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['SMTP_PASS'],
      message: 'SMTP_USER y SMTP_PASS deben configurarse juntos.',
    });
  }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Configuración de entorno inválida:', parsed.error.flatten().fieldErrors);
  throw new Error('Revisa server/.env — faltan variables obligatorias.');
}

export const env = {
  ...parsed.data,
  MONGODB_URI: resolveMongoUri(parsed.data, parsed.data.NODE_ENV),
  isProd: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
  uploadDir: parsed.data.UPLOAD_DIR
    ? path.resolve(parsed.data.UPLOAD_DIR)
    : path.resolve(process.cwd(), 'uploads'),
};
