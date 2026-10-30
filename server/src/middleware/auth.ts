import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { AppError } from '../lib/http';
import { verifySessionToken } from '../lib/auth';
import { prisma } from '../lib/prisma';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  tokenVersion: number;
}

function readToken(req: Request): string | null {
  const cookieToken = req.cookies?.[env.COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) return cookieToken;

  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return null;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = readToken(req);
    if (!token) throw new AppError(401, 'Debes iniciar sesión.', 'UNAUTHENTICATED');

    let payload;
    try {
      payload = verifySessionToken(token);
    } catch {
      throw new AppError(401, 'Tu sesión expiró. Inicia sesión de nuevo.', 'SESSION_EXPIRED');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        tokenVersion: true,
      },
    });

    if (!user) throw new AppError(401, 'La sesión ya no es válida.', 'UNAUTHENTICATED');
    if (user.status === 'SUSPENDED') {
      throw new AppError(403, 'Tu cuenta está suspendida. Contacta a soporte.', 'ACCOUNT_SUSPENDED');
    }
    if (user.tokenVersion !== payload.tokenVersion) {
      throw new AppError(401, 'Tu sesión expiró. Inicia sesión de nuevo.', 'SESSION_EXPIRED');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'Debes iniciar sesión.', 'UNAUTHENTICATED'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError(403, 'No tienes permisos para esta acción.', 'FORBIDDEN'));
      return;
    }
    next();
  };
}

export function requireActiveDriver(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.status !== 'ACTIVE') {
    next(new AppError(403, 'Tu cuenta de conductor requiere aprobación administrativa.', 'DRIVER_APPROVAL_REQUIRED'));
    return;
  }
  next();
}
