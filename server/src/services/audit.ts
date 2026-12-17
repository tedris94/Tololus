import { Request } from 'express';
import { db } from '../config/db';

export async function writeAudit(opts: {
  actorId?: number | null;
  action: string;
  entity: string;
  entityId?: number | string | null;
  metadata?: Record<string, unknown>;
  req?: Request;
}) {
  const ip =
    (opts.req?.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    opts.req?.ip ||
    null;
  const user_agent = opts.req?.headers['user-agent']?.slice(0, 500) || null;

  await db('audit_logs').insert({
    actor_id: opts.actorId ?? null,
    action: opts.action,
    entity: opts.entity,
    entity_id: opts.entityId != null ? String(opts.entityId) : null,
    metadata: opts.metadata ? JSON.stringify(opts.metadata) : null,
    ip,
    user_agent,
  });

  // Keep legacy activity_logs in sync for existing admin UI
  await db('activity_logs').insert({
    admin_id: opts.actorId ?? null,
    action: opts.action,
    entity: opts.entity,
    entity_id: opts.entityId != null ? String(opts.entityId) : null,
    meta: opts.metadata ? JSON.stringify(opts.metadata) : null,
  });
}
