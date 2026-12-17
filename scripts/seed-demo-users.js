#!/usr/bin/env node
/**
 * Upserts demo users for every RBAC role.
 * Passwords are generated at runtime (never hardcoded) and written only to a
 * local file that is gitignored (DEMO_USERS_PASSWORDS.txt).
 *
 * Usage: node scripts/seed-demo-users.js [--out=path/to/file.txt]
 */
require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const knexConfig = require('../server/knexfile.cjs');
const knex = require('knex')(knexConfig);

/** Strong one-off password — never commit literal demo passwords. */
function generatePassword() {
  return `${crypto.randomBytes(12).toString('base64url')}!Aa1`;
}

const DEMO_USER_DEFS = [
  {
    email: 'admin@tololus.com',
    name: 'Site Admin',
    roleSlug: 'super_administrator',
    legacyDbRole: 'super_admin',
    notes: 'Full access including roles.manage',
  },
  {
    email: 'admin.ops@tololus.com',
    name: 'Ops Administrator',
    roleSlug: 'administrator',
    legacyDbRole: 'admin',
    notes: 'All capabilities except roles.manage',
  },
  {
    email: 'hr.manager@tololus.com',
    name: 'HR Manager',
    roleSlug: 'hr_manager',
    legacyDbRole: 'admin',
    notes: 'HR, leave approve, jobs & applications',
  },
  {
    email: 'hr.officer@tololus.com',
    name: 'HR Officer',
    roleSlug: 'hr_officer',
    legacyDbRole: 'admin',
    notes: 'Employees, leave view, applications',
  },
  {
    email: 'dept.manager@tololus.com',
    name: 'Department Manager',
    roleSlug: 'department_manager',
    legacyDbRole: 'admin',
    notes: 'Team leave approve / request',
  },
  {
    email: 'employee@tololus.com',
    name: 'Demo Employee',
    roleSlug: 'employee',
    legacyDbRole: 'admin',
    notes: 'Own leave & tickets',
  },
  {
    email: 'content.manager@tololus.com',
    name: 'Content Manager',
    roleSlug: 'content_manager',
    legacyDbRole: 'admin',
    notes: 'CMS edit, publish, media, settings',
  },
  {
    email: 'content.editor@tololus.com',
    name: 'Content Editor',
    roleSlug: 'content_editor',
    legacyDbRole: 'admin',
    notes: 'CMS edit & media (no publish)',
  },
  {
    email: 'support.manager@tololus.com',
    name: 'Support Manager',
    roleSlug: 'support_manager',
    legacyDbRole: 'admin',
    notes: 'Tickets assign + enquiries',
  },
  {
    email: 'support.agent@tololus.com',
    name: 'Support Agent',
    roleSlug: 'support_agent',
    legacyDbRole: 'admin',
    notes: 'Tickets & enquiries',
  },
  {
    email: 'user@tololus.com',
    name: 'Registered User',
    roleSlug: 'registered_user',
    legacyDbRole: 'admin',
    notes: 'Dashboard, tickets, notifications',
  },
  {
    email: 'applicant@tololus.com',
    name: 'Job Applicant',
    roleSlug: 'job_applicant',
    legacyDbRole: 'admin',
    notes: 'Dashboard & notifications only',
  },
];

function outPath() {
  const hit = process.argv.find((a) => a.startsWith('--out='));
  if (hit) return hit.slice('--out='.length);
  return path.join(__dirname, '..', 'DEMO_USERS_PASSWORDS.txt');
}

async function upsertUser(demo) {
  const hash = await bcrypt.hash(demo.password, 12);
  const email = demo.email.toLowerCase();
  const existing = await knex('users').where({ email }).first();
  let userId;
  const payload = {
    name: demo.name,
    password_hash: hash,
    role: demo.legacyDbRole,
    legacy_role: demo.roleSlug,
    is_active: true,
    status: 'active',
    email_verified_at: knex.fn.now(),
    updated_at: knex.fn.now(),
  };

  if (existing) {
    await knex('users').where({ id: existing.id }).update(payload);
    userId = existing.id;
  } else {
    const [id] = await knex('users').insert({
      email,
      ...payload,
      created_at: knex.fn.now(),
    });
    userId = id;
  }

  const role = await knex('roles').where({ slug: demo.roleSlug }).first();
  if (!role) {
    throw new Error(`Role missing: ${demo.roleSlug} — run npm run seed first`);
  }

  await knex('user_roles').where({ user_id: userId }).del();
  await knex('user_roles').insert({ user_id: userId, role_id: role.id });

  return { userId, action: existing ? 'updated' : 'created' };
}

function buildPasswordFile(users) {
  const lines = [
    'Tololus Global Resources — Demo user passwords',
    `Generated: ${new Date().toISOString()}`,
    'Login: https://tololus.com/login',
    'These accounts are for product testing and client feedback only.',
    'Change or disable them before production go-live with real users.',
    'THIS FILE IS LOCAL-ONLY — do not commit or share publicly.',
    '',
    'Role                      | Email                         | Password        | Access notes',
    '--------------------------|-------------------------------|-----------------|------------------------------------------',
  ];

  for (const u of users) {
    const role = u.roleSlug.padEnd(25);
    const email = u.email.padEnd(29);
    const pass = u.password.padEnd(15);
    lines.push(`${role} | ${email} | ${pass} | ${u.notes}`);
  }

  lines.push('');
  lines.push('Quick copy list:');
  lines.push('');
  for (const u of users) {
    lines.push(`${u.name} (${u.roleSlug})`);
    lines.push(`  Email:    ${u.email}`);
    lines.push(`  Password: ${u.password}`);
    lines.push(`  Notes:    ${u.notes}`);
    lines.push('');
  }
  return lines.join('\n');
}

async function main() {
  const roleCount = await knex('roles').count({ c: '*' }).first();
  if (!roleCount || Number(roleCount.c) < 1) {
    throw new Error('No roles found. Run: npm run seed');
  }

  const demoUsers = DEMO_USER_DEFS.map((def) => ({
    ...def,
    password: generatePassword(),
  }));

  const results = [];
  for (const demo of demoUsers) {
    const r = await upsertUser(demo);
    results.push({ email: demo.email, role: demo.roleSlug, ...r });
    console.log(`${r.action}: ${demo.email} → ${demo.roleSlug}`);
  }

  const file = outPath();
  fs.writeFileSync(file, buildPasswordFile(demoUsers), 'utf8');
  console.log(`Password sheet written: ${file}`);
  console.log(`Users processed: ${results.length}`);
  await knex.destroy();
}

main().catch(async (err) => {
  console.error(err);
  await knex.destroy();
  process.exit(1);
});
