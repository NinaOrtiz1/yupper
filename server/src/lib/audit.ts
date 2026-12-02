import { databaseCollections } from '../db';
import { newDocumentId, timestamps } from '../db/models';
import { safeErrorDetails } from './safe-error';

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
    const collections = await databaseCollections();
    await collections.activityLogs.insertOne({
      _id: newDocumentId(),
      actorId: event.actorId ?? null,
      action: event.action,
      entity: event.entity,
      entityId: event.entityId ?? null,
      meta: event.meta ? JSON.stringify(event.meta) : null,
      ip: event.ip ?? null,
      ...timestamps(),
    });
  } catch (error) {
    console.error('[audit] No fue posible registrar el evento', safeErrorDetails(error));
  }
}
