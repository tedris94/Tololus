const CAPABILITIES = [
  { slug: 'dashboard.view', name: 'View dashboard', module: 'system' },
  { slug: 'users.view', name: 'View users', module: 'users' },
  { slug: 'users.manage', name: 'Manage users', module: 'users' },
  { slug: 'users.invite', name: 'Invite staff', module: 'users' },
  { slug: 'roles.manage', name: 'Manage roles', module: 'users' },
  { slug: 'cms.view', name: 'View CMS', module: 'cms' },
  { slug: 'cms.edit', name: 'Edit CMS content', module: 'cms' },
  { slug: 'cms.publish', name: 'Publish CMS content', module: 'cms' },
  { slug: 'cms.media', name: 'Manage media', module: 'cms' },
  { slug: 'settings.manage', name: 'Manage settings', module: 'system' },
  { slug: 'employees.view', name: 'View employees', module: 'hr' },
  { slug: 'employees.manage', name: 'Manage employees', module: 'hr' },
  { slug: 'employees.documents', name: 'Employee documents', module: 'hr' },
  { slug: 'leave.view', name: 'View leave', module: 'hr' },
  { slug: 'leave.request', name: 'Request leave', module: 'hr' },
  { slug: 'leave.approve', name: 'Approve leave', module: 'hr' },
  { slug: 'departments.manage', name: 'Manage departments', module: 'hr' },
  { slug: 'jobs.view', name: 'View vacancies', module: 'recruit' },
  { slug: 'jobs.manage', name: 'Manage vacancies', module: 'recruit' },
  { slug: 'applications.view', name: 'View applications', module: 'recruit' },
  { slug: 'applications.manage', name: 'Manage applications', module: 'recruit' },
  { slug: 'tickets.view', name: 'View tickets', module: 'support' },
  { slug: 'tickets.manage', name: 'Manage tickets', module: 'support' },
  { slug: 'tickets.assign', name: 'Assign tickets', module: 'support' },
  { slug: 'enquiries.view', name: 'View enquiries', module: 'support' },
  { slug: 'enquiries.manage', name: 'Manage enquiries', module: 'support' },
  { slug: 'audit.view', name: 'View audit log', module: 'system' },
  { slug: 'notifications.view', name: 'View notifications', module: 'system' },
];

const ALL = CAPABILITIES.map((c) => c.slug);

const ROLE_CAPS = {
  super_administrator: ALL,
  administrator: ALL.filter((c) => c !== 'roles.manage'),
  hr_manager: [
    'dashboard.view',
    'employees.view',
    'employees.manage',
    'employees.documents',
    'leave.view',
    'leave.approve',
    'departments.manage',
    'jobs.view',
    'jobs.manage',
    'applications.view',
    'applications.manage',
    'notifications.view',
  ],
  hr_officer: [
    'dashboard.view',
    'employees.view',
    'employees.manage',
    'employees.documents',
    'leave.view',
    'jobs.view',
    'applications.view',
    'applications.manage',
    'notifications.view',
  ],
  department_manager: [
    'dashboard.view',
    'employees.view',
    'leave.view',
    'leave.approve',
    'leave.request',
    'notifications.view',
  ],
  employee: ['dashboard.view', 'leave.view', 'leave.request', 'tickets.view', 'notifications.view'],
  content_manager: [
    'dashboard.view',
    'cms.view',
    'cms.edit',
    'cms.publish',
    'cms.media',
    'settings.manage',
    'notifications.view',
  ],
  content_editor: ['dashboard.view', 'cms.view', 'cms.edit', 'cms.media', 'notifications.view'],
  support_manager: [
    'dashboard.view',
    'tickets.view',
    'tickets.manage',
    'tickets.assign',
    'enquiries.view',
    'enquiries.manage',
    'notifications.view',
  ],
  support_agent: [
    'dashboard.view',
    'tickets.view',
    'tickets.manage',
    'enquiries.view',
    'enquiries.manage',
    'notifications.view',
  ],
  registered_user: ['dashboard.view', 'tickets.view', 'notifications.view'],
  job_applicant: ['dashboard.view', 'notifications.view'],
};

const ROLES = [
  { slug: 'super_administrator', name: 'Super Administrator', sort_order: 1 },
  { slug: 'administrator', name: 'Administrator', sort_order: 2 },
  { slug: 'hr_manager', name: 'HR Manager', sort_order: 3 },
  { slug: 'hr_officer', name: 'HR Officer', sort_order: 4 },
  { slug: 'department_manager', name: 'Department Manager', sort_order: 5 },
  { slug: 'employee', name: 'Employee', sort_order: 6 },
  { slug: 'content_manager', name: 'Content Manager', sort_order: 7 },
  { slug: 'content_editor', name: 'Content Editor', sort_order: 8 },
  { slug: 'support_manager', name: 'Support Manager', sort_order: 9 },
  { slug: 'support_agent', name: 'Support Agent', sort_order: 10 },
  { slug: 'registered_user', name: 'Registered User', sort_order: 11 },
  { slug: 'job_applicant', name: 'Job Applicant', sort_order: 12 },
];

/**
 * @param {import('knex').Knex} knex
 */
exports.seed = async function seed(knex) {
  for (const cap of CAPABILITIES) {
    const existing = await knex('capabilities').where({ slug: cap.slug }).first();
    if (!existing) {
      await knex('capabilities').insert({ ...cap, created_at: knex.fn.now(), updated_at: knex.fn.now() });
    }
  }

  for (const role of ROLES) {
    let row = await knex('roles').where({ slug: role.slug }).first();
    if (!row) {
      const [id] = await knex('roles').insert({
        ...role,
        is_system: true,
        description: role.name,
        created_at: knex.fn.now(),
        updated_at: knex.fn.now(),
      });
      row = { id };
    }

    const capSlugs = ROLE_CAPS[role.slug] || [];
    for (const slug of capSlugs) {
      const cap = await knex('capabilities').where({ slug }).first();
      if (!cap) continue;
      const link = await knex('role_capabilities').where({ role_id: row.id, capability_id: cap.id }).first();
      if (!link) {
        await knex('role_capabilities').insert({ role_id: row.id, capability_id: cap.id });
      }
    }
  }

  // Migrate legacy admins into RBAC roles
  const superRole = await knex('roles').where({ slug: 'super_administrator' }).first();
  const adminRole = await knex('roles').where({ slug: 'administrator' }).first();
  const users = await knex('users').select('id', 'role', 'legacy_role');
  for (const user of users) {
    const legacy = user.legacy_role || user.role;
    const roleId = legacy === 'super_admin' ? superRole?.id : adminRole?.id;
    if (!roleId) continue;
    const exists = await knex('user_roles').where({ user_id: user.id, role_id: roleId }).first();
    if (!exists) {
      await knex('user_roles').insert({
        user_id: user.id,
        role_id: roleId,
        created_at: knex.fn.now(),
        updated_at: knex.fn.now(),
      });
    }
  }

  const leaveDefaults = [
    { name: 'Annual Leave', code: 'AL', default_days: 20 },
    { name: 'Sick Leave', code: 'SL', default_days: 10 },
    { name: 'Unpaid Leave', code: 'UL', default_days: 0 },
  ];
  for (const lt of leaveDefaults) {
    const existing = await knex('leave_types').where({ name: lt.name }).first();
    if (!existing) {
      await knex('leave_types').insert({
        ...lt,
        requires_approval: true,
        is_active: true,
        created_at: knex.fn.now(),
        updated_at: knex.fn.now(),
      });
    }
  }
};
