import { db } from '../config/db';

export async function logActivity(
  adminId: number | null,
  action: string,
  entity: string,
  entityId?: number | string | null,
  meta?: Record<string, unknown>
) {
  await db('activity_logs').insert({
    admin_id: adminId,
    action,
    entity,
    entity_id: entityId != null ? String(entityId) : null,
    meta: meta ? JSON.stringify(meta) : null,
  });
}
