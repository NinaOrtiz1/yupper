import crypto from 'node:crypto';
import type { CookieOptions, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface SessionPayload {
  sub: string;
  role: string;
  tokenVersion: number;
}

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? 'none' : 'lax',
  path: '/',
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createSessionToken(payload: SessionPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    issuer: 'yupper-web',
    audience: 'yupper-web',
  });
}

export function verifySessionToken(token: string): SessionPayload {
  return jwt.verify(token, env.JWT_SECRET, {
    issuer: 'yupper-web',
    audience: 'yupper-web',
  }) as SessionPayload;
}

export function setSessionCookie(res: Response, token: string): void {
  const decoded = jwt.decode(token);
  const expiresAt = typeof decoded === 'object' && decoded !== null ? decoded.exp : undefined;
  const maxAge =
    typeof expiresAt === 'number' ? Math.max(0, expiresAt * 1000 - Date.now()) : undefined;
  res.cookie(env.COOKIE_NAME, token, {
    ...cookieOptions,
    ...(maxAge !== undefined ? { maxAge } : {}),
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(env.COOKIE_NAME, cookieOptions);
}

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function publicUser(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  status: string;
  avatarUrl: string | null;
  isAvailable: boolean;
  createdAt: Date;
  lastLoginAt: Date | null;
}) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    role: user.role,
    status: user.status,
    avatarUrl: user.avatarUrl,
    isAvailable: user.isAvailable,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}
