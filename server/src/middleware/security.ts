import type { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { AppError } from '../lib/http';

const allowedOrigins = new Set([
  env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(env.isProd ? [] : ['http://localhost:4173', 'http://127.0.0.1:4173']),
]);

export function isAllowedOrigin(origin?: string): boolean {
  return !origin || allowedOrigins.has(origin);
}

export function verifyOrigin(req: Request, _res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }
  if (!isAllowedOrigin(req.headers.origin)) {
    next(new AppError(403, 'Origen no permitido.', 'ORIGIN_NOT_ALLOWED'));
    return;
  }
  next();
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 10_000 : 600,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMIT', message: 'Demasiadas solicitudes. Intenta más tarde.' } },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 10_000 : 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    error: {
      code: 'AUTH_RATE_LIMIT',
      message: 'Demasiados intentos. Espera unos minutos antes de volver a intentarlo.',
    },
  },
});

export const publicWriteLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: env.isTest ? 10_000 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: { code: 'CONTACT_RATE_LIMIT', message: 'Demasiados mensajes. Intenta más tarde.' },
  },
});
