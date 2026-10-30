import { prisma } from './prisma';

export interface AuditEvent {
  actorId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: Record<string, unknown>;
  ip?: string | null;
}

export async function logActivity(event: AuditEvent): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        actorId: event.actorId ?? null,
        action: event.action,
        entity: event.entity,
        entityId: event.entityId ?? null,
        meta: event.meta ? JSON.stringify(event.meta) : null,
        ip: event.ip ?? null,
      },
    });
  } catch (error) {
    console.error('[audit] No fue posible registrar el evento', error);
  }
}
