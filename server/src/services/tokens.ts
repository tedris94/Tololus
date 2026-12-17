import crypto from 'crypto';
import { db } from '../config/db';
import { env } from '../config/env';

export function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateRawToken() {
  return crypto.randomBytes(32).toString('hex');
}

export async function createAuthToken(opts: {
  type: 'invite' | 'verify' | 'reset';
  userId?: number | null;
  email?: string | null;
  roleId?: number | null;
  createdBy?: number | null;
  meta?: Record<string, unknown>;
  ttlHours?: number;
}) {
  const raw = generateRawToken();
  const token_hash = hashToken(raw);
  const ttl =
    opts.ttlHours ??
    (opts.type === 'invite'
      ? env.inviteTokenTtlHours
      : opts.type === 'reset'
        ? env.resetTokenTtlHours
        : env.verifyTokenTtlHours);
  const expires_at = new Date(Date.now() + ttl * 60 * 60 * 1000);

  await db('auth_tokens').insert({
    user_id: opts.userId ?? null,
    email: opts.email ? opts.email.toLowerCase() : null,
    type: opts.type,
    token_hash,
    role_id: opts.roleId ?? null,
    meta: opts.meta ? JSON.stringify(opts.meta) : null,
    expires_at,
    created_by: opts.createdBy ?? null,
  });

  return { raw, expires_at };
}

export async function consumeAuthToken(raw: string, type: string) {
  const token_hash = hashToken(raw);
  const row = await db('auth_tokens').where({ token_hash, type }).first();
  if (!row) return null;
  if (row.used_at) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  await db('auth_tokens').where({ id: row.id }).update({ used_at: db.fn.now() });
  return row;
}

export async function findValidAuthToken(raw: string, type: string) {
  const token_hash = hashToken(raw);
  const row = await db('auth_tokens').where({ token_hash, type }).first();
  if (!row || row.used_at) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  return row;
}
