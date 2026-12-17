#!/usr/bin/env node
require('dotenv').config();
const bcrypt = require('bcryptjs');
const knexConfig = require('../server/knexfile.cjs');
const knex = require('knex')(knexConfig);

function arg(name) {
  const prefix = `--${name}=`;
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : null;
}

async function main() {
  const email = (arg('email') || '').toLowerCase();
  const password = arg('password');
  const name = arg('name') || 'Administrator';
  const role = arg('role') || 'super_admin';
  const roleSlug = role === 'super_admin' || role === 'super_administrator' ? 'super_administrator' : 'administrator';

  if (!email || !password) {
    console.error('Usage: npm run create-admin -- --email=admin@example.com --password=SecurePass123 --name="Admin Name"');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('Password must be at least 8 characters.');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 12);
  let userId;
  const existing = await knex('users').where({ email }).first();
  if (existing) {
    await knex('users').where({ email }).update({
      name,
      password_hash: hash,
      role: role === 'super_admin' || role === 'admin' ? role : 'admin',
      legacy_role: roleSlug,
      is_active: true,
      status: 'active',
      email_verified_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });
    userId = existing.id;
    console.log(`Updated admin user: ${email}`);
  } else {
    const [id] = await knex('users').insert({
      name,
      email,
      password_hash: hash,
      role: role === 'super_admin' ? 'super_admin' : 'admin',
      legacy_role: roleSlug,
      is_active: true,
      status: 'active',
      email_verified_at: knex.fn.now(),
    });
    userId = id;
    console.log(`Created admin user: ${email}`);
  }

  const rbacRole = await knex('roles').where({ slug: roleSlug }).first();
  if (rbacRole) {
    const link = await knex('user_roles').where({ user_id: userId, role_id: rbacRole.id }).first();
    if (!link) {
      await knex('user_roles').insert({ user_id: userId, role_id: rbacRole.id });
    }
  } else {
    console.warn('RBAC role missing — run npm run seed');
  }

  await knex.destroy();
}

main().catch(async (err) => {
  console.error(err);
  await knex.destroy();
  process.exit(1);
});
