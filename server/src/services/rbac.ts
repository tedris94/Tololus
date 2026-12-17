import { db } from '../config/db';

export async function getUserCapabilities(userId: number): Promise<string[]> {
  const rows = await db('capabilities as c')
    .join('role_capabilities as rc', 'rc.capability_id', 'c.id')
    .join('user_roles as ur', 'ur.role_id', 'rc.role_id')
    .where('ur.user_id', userId)
    .distinct('c.slug')
    .pluck('c.slug');
  return rows as string[];
}

export async function getUserRoles(userId: number) {
  return db('roles as r')
    .join('user_roles as ur', 'ur.role_id', 'r.id')
    .where('ur.user_id', userId)
    .select('r.id', 'r.slug', 'r.name');
}

export async function userHasCapability(userId: number, capability: string) {
  const caps = await getUserCapabilities(userId);
  return caps.includes(capability);
}

export async function assignRoleBySlug(userId: number, roleSlug: string) {
  const role = await db('roles').where({ slug: roleSlug }).first();
  if (!role) throw new Error(`Role not found: ${roleSlug}`);
  const exists = await db('user_roles').where({ user_id: userId, role_id: role.id }).first();
  if (!exists) {
    await db('user_roles').insert({ user_id: userId, role_id: role.id });
  }
  return role;
}

export async function replaceUserRoles(userId: number, roleIds: number[]) {
  await db('user_roles').where({ user_id: userId }).del();
  if (roleIds.length) {
    await db('user_roles').insert(
      roleIds.map((role_id) => ({
        user_id: userId,
        role_id,
      }))
    );
  }
}
