import type { Role, User } from './types';

export function roleHome(user: User | null | undefined): string {
  if (!user) return '/iniciar-sesion';
  switch (user.role) {
    case 'ADMIN':
      return '/admin';
    case 'EDITOR':
      return '/admin/contenido';
    case 'MERCHANT':
      return '/app/negocio';
    case 'DRIVER':
      return '/app/conductor';
    default:
      return '/app';
  }
}

export function hasRole(user: User | null | undefined, roles: Role[]): boolean {
  return Boolean(user && roles.includes(user.role));
}
