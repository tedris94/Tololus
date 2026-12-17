import { db } from '../config/db';

export async function notifyUser(opts: {
  userId: number;
  type: string;
  title: string;
  body?: string;
  link?: string;
  meta?: Record<string, unknown>;
}) {
  await db('notifications').insert({
    user_id: opts.userId,
    type: opts.type,
    title: opts.title,
    body: opts.body ?? null,
    link: opts.link ?? null,
    meta: opts.meta ? JSON.stringify(opts.meta) : null,
  });
}

export async function notifyUsersWithCapability(
  capability: string,
  opts: Omit<Parameters<typeof notifyUser>[0], 'userId'>
) {
  const userIds = await db('users as u')
    .join('user_roles as ur', 'ur.user_id', 'u.id')
    .join('role_capabilities as rc', 'rc.role_id', 'ur.role_id')
    .join('capabilities as c', 'c.id', 'rc.capability_id')
    .where('c.slug', capability)
    .where('u.is_active', true)
    .where('u.status', 'active')
    .distinct('u.id')
    .pluck('u.id');

  for (const userId of userIds) {
    await notifyUser({ ...opts, userId });
  }
}
