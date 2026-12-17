/**
 * TGR management platform: RBAC, tokens, private files, HR, recruitment, tickets, notifications, audit.
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  // --- Users extensions ---
  await knex.schema.alterTable('users', (t) => {
    t.string('phone', 40).nullable();
    t.timestamp('email_verified_at').nullable();
    t.string('status', 32).notNullable().defaultTo('active'); // active|suspended|invited
    t.integer('avatar_media_id').unsigned().nullable().references('id').inTable('media').onDelete('SET NULL');
    t.timestamp('last_login_at').nullable();
    t.string('legacy_role', 40).nullable();
  });

  await knex('users').update({
    legacy_role: knex.ref('role'),
    email_verified_at: knex.fn.now(),
    status: knex.raw("CASE WHEN is_active = 1 THEN 'active' ELSE 'suspended' END"),
  });

  // --- RBAC ---
  await knex.schema.createTable('roles', (t) => {
    t.increments('id').primary();
    t.string('slug', 80).notNullable().unique();
    t.string('name', 120).notNullable();
    t.text('description').nullable();
    t.boolean('is_system').notNullable().defaultTo(true);
    t.integer('sort_order').notNullable().defaultTo(0);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('capabilities', (t) => {
    t.increments('id').primary();
    t.string('slug', 120).notNullable().unique();
    t.string('name', 160).notNullable();
    t.string('module', 80).notNullable();
    t.text('description').nullable();
    t.timestamps(true, true);
  });

  await knex.schema.createTable('role_capabilities', (t) => {
    t.increments('id').primary();
    t.integer('role_id').unsigned().notNullable().references('id').inTable('roles').onDelete('CASCADE');
    t.integer('capability_id').unsigned().notNullable().references('id').inTable('capabilities').onDelete('CASCADE');
    t.unique(['role_id', 'capability_id']);
  });

  await knex.schema.createTable('user_roles', (t) => {
    t.increments('id').primary();
    t.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.integer('role_id').unsigned().notNullable().references('id').inTable('roles').onDelete('CASCADE');
    t.timestamps(true, true);
    t.unique(['user_id', 'role_id']);
  });

  // --- Auth tokens ---
  await knex.schema.createTable('auth_tokens', (t) => {
    t.increments('id').primary();
    t.integer('user_id').unsigned().nullable().references('id').inTable('users').onDelete('CASCADE');
    t.string('email', 190).nullable();
    t.string('type', 40).notNullable(); // invite|verify|reset
    t.string('token_hash', 128).notNullable().unique();
    t.integer('role_id').unsigned().nullable().references('id').inTable('roles').onDelete('SET NULL');
    t.json('meta').nullable();
    t.timestamp('expires_at').notNullable();
    t.timestamp('used_at').nullable();
    t.integer('created_by').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.timestamps(true, true);
    t.index(['type', 'email']);
  });

  // --- Private files ---
  await knex.schema.createTable('private_files', (t) => {
    t.increments('id').primary();
    t.string('filename', 255).notNullable();
    t.string('original_name', 255);
    t.string('storage_path', 500).notNullable();
    t.string('mime', 120);
    t.integer('size').unsigned();
    t.string('entity_type', 80).nullable();
    t.integer('entity_id').unsigned().nullable();
    t.integer('uploaded_by').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.timestamps(true, true);
    t.index(['entity_type', 'entity_id']);
  });

  // --- Notifications ---
  await knex.schema.createTable('notifications', (t) => {
    t.increments('id').primary();
    t.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.string('type', 80).notNullable();
    t.string('title', 255).notNullable();
    t.text('body').nullable();
    t.string('link', 500).nullable();
    t.json('meta').nullable();
    t.timestamp('read_at').nullable();
    t.timestamps(true, true);
    t.index(['user_id', 'read_at']);
  });

  // --- Audit logs (richer; keep activity_logs for compatibility) ---
  await knex.schema.createTable('audit_logs', (t) => {
    t.increments('id').primary();
    t.integer('actor_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.string('action', 80).notNullable();
    t.string('entity', 80).notNullable();
    t.string('entity_id', 80).nullable();
    t.json('metadata').nullable();
    t.string('ip', 64).nullable();
    t.string('user_agent', 500).nullable();
    t.timestamps(true, true);
    t.index(['entity', 'entity_id']);
    t.index(['actor_id', 'created_at']);
  });

  // --- CMS soft extras ---
  await knex.schema.alterTable('insights', (t) => {
    t.integer('author_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.string('tags', 500).nullable();
    t.timestamp('deleted_at').nullable();
  });

  await knex.schema.alterTable('enquiries', (t) => {
    t.integer('assigned_to').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.boolean('is_spam').notNullable().defaultTo(false);
    t.integer('converted_ticket_id').unsigned().nullable();
  });

  // --- HR ---
  await knex.schema.createTable('departments', (t) => {
    t.increments('id').primary();
    t.string('name', 160).notNullable().unique();
    t.string('code', 40).nullable();
    t.text('description').nullable();
    t.integer('manager_employee_id').unsigned().nullable();
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('positions', (t) => {
    t.increments('id').primary();
    t.integer('department_id').unsigned().nullable().references('id').inTable('departments').onDelete('SET NULL');
    t.string('title', 160).notNullable();
    t.text('description').nullable();
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('employees', (t) => {
    t.increments('id').primary();
    t.integer('user_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.integer('department_id').unsigned().nullable().references('id').inTable('departments').onDelete('SET NULL');
    t.integer('position_id').unsigned().nullable().references('id').inTable('positions').onDelete('SET NULL');
    t.integer('manager_id').unsigned().nullable();
    t.string('employee_code', 40).nullable().unique();
    t.string('first_name', 80).notNullable();
    t.string('last_name', 80).notNullable();
    t.string('email', 190).notNullable();
    t.string('phone', 40).nullable();
    t.date('hire_date').nullable();
    t.string('employment_status', 40).notNullable().defaultTo('active'); // active|on_leave|terminated
    t.date('date_of_birth').nullable();
    t.string('work_location', 160).nullable();
    t.json('emergency_contact').nullable();
    t.timestamps(true, true);
    t.index(['department_id', 'employment_status']);
  });

  await knex.schema.alterTable('employees', (t) => {
    t.foreign('manager_id').references('id').inTable('employees').onDelete('SET NULL');
  });

  await knex.schema.alterTable('departments', (t) => {
    t.foreign('manager_employee_id').references('id').inTable('employees').onDelete('SET NULL');
  });

  await knex.schema.createTable('employee_documents', (t) => {
    t.increments('id').primary();
    t.integer('employee_id').unsigned().notNullable().references('id').inTable('employees').onDelete('CASCADE');
    t.integer('file_id').unsigned().notNullable().references('id').inTable('private_files').onDelete('CASCADE');
    t.string('doc_type', 80).notNullable().defaultTo('other');
    t.string('title', 200).nullable();
    t.integer('uploaded_by').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.timestamps(true, true);
  });

  await knex.schema.createTable('leave_types', (t) => {
    t.increments('id').primary();
    t.string('name', 120).notNullable().unique();
    t.string('code', 40).nullable();
    t.integer('default_days').notNullable().defaultTo(0);
    t.boolean('requires_approval').notNullable().defaultTo(true);
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('leave_balances', (t) => {
    t.increments('id').primary();
    t.integer('employee_id').unsigned().notNullable().references('id').inTable('employees').onDelete('CASCADE');
    t.integer('leave_type_id').unsigned().notNullable().references('id').inTable('leave_types').onDelete('CASCADE');
    t.integer('year').notNullable();
    t.decimal('entitled', 8, 2).notNullable().defaultTo(0);
    t.decimal('used', 8, 2).notNullable().defaultTo(0);
    t.decimal('pending', 8, 2).notNullable().defaultTo(0);
    t.timestamps(true, true);
    t.unique(['employee_id', 'leave_type_id', 'year']);
  });

  await knex.schema.createTable('leave_requests', (t) => {
    t.increments('id').primary();
    t.integer('employee_id').unsigned().notNullable().references('id').inTable('employees').onDelete('CASCADE');
    t.integer('leave_type_id').unsigned().notNullable().references('id').inTable('leave_types').onDelete('RESTRICT');
    t.date('start_date').notNullable();
    t.date('end_date').notNullable();
    t.decimal('days', 8, 2).notNullable();
    t.text('reason').nullable();
    t.string('status', 40).notNullable().defaultTo('pending'); // pending|approved|rejected|cancelled
    t.integer('approver_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.text('approver_note').nullable();
    t.timestamp('decided_at').nullable();
    t.timestamps(true, true);
    t.index(['status', 'start_date']);
  });

  // --- Recruitment ---
  await knex.schema.createTable('job_vacancies', (t) => {
    t.increments('id').primary();
    t.string('slug', 160).notNullable().unique();
    t.string('title', 200).notNullable();
    t.integer('department_id').unsigned().nullable().references('id').inTable('departments').onDelete('SET NULL');
    t.string('location', 160).nullable();
    t.string('employment_type', 60).notNullable().defaultTo('full_time');
    t.text('summary').nullable();
    t.text('description').notNullable();
    t.text('requirements').nullable();
    t.string('status', 40).notNullable().defaultTo('draft'); // draft|published|closed
    t.timestamp('published_at').nullable();
    t.timestamp('closes_at').nullable();
    t.integer('created_by').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.timestamps(true, true);
    t.index(['status', 'published_at']);
  });

  await knex.schema.createTable('job_applications', (t) => {
    t.increments('id').primary();
    t.integer('vacancy_id').unsigned().notNullable().references('id').inTable('job_vacancies').onDelete('CASCADE');
    t.integer('user_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.string('full_name', 160).notNullable();
    t.string('email', 190).notNullable();
    t.string('phone', 40).nullable();
    t.text('cover_letter').nullable();
    t.integer('cv_file_id').unsigned().nullable().references('id').inTable('private_files').onDelete('SET NULL');
    t.string('status', 40).notNullable().defaultTo('submitted');
    // submitted|screening|interview|offer|hired|rejected|withdrawn
    t.text('internal_notes').nullable();
    t.string('source', 80).nullable();
    t.timestamps(true, true);
    t.index(['vacancy_id', 'status']);
    t.index(['email']);
  });

  await knex.schema.createTable('application_status_history', (t) => {
    t.increments('id').primary();
    t.integer('application_id').unsigned().notNullable().references('id').inTable('job_applications').onDelete('CASCADE');
    t.string('from_status', 40).nullable();
    t.string('to_status', 40).notNullable();
    t.integer('changed_by').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.text('note').nullable();
    t.timestamps(true, true);
  });

  // --- Tickets ---
  await knex.schema.createTable('tickets', (t) => {
    t.increments('id').primary();
    t.string('ref', 32).notNullable().unique();
    t.string('subject', 255).notNullable();
    t.text('description').notNullable();
    t.string('status', 40).notNullable().defaultTo('open'); // open|pending|in_progress|resolved|closed
    t.string('priority', 40).notNullable().defaultTo('normal'); // low|normal|high|urgent
    t.integer('requester_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.string('requester_email', 190).nullable();
    t.string('requester_name', 160).nullable();
    t.integer('assignee_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.integer('enquiry_id').unsigned().nullable().references('id').inTable('enquiries').onDelete('SET NULL');
    t.timestamp('resolved_at').nullable();
    t.timestamps(true, true);
    t.index(['status', 'priority']);
  });

  await knex.schema.createTable('ticket_messages', (t) => {
    t.increments('id').primary();
    t.integer('ticket_id').unsigned().notNullable().references('id').inTable('tickets').onDelete('CASCADE');
    t.integer('author_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    t.text('body').notNullable();
    t.boolean('is_internal').notNullable().defaultTo(false);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('ticket_attachments', (t) => {
    t.increments('id').primary();
    t.integer('ticket_id').unsigned().notNullable().references('id').inTable('tickets').onDelete('CASCADE');
    t.integer('message_id').unsigned().nullable().references('id').inTable('ticket_messages').onDelete('SET NULL');
    t.integer('file_id').unsigned().notNullable().references('id').inTable('private_files').onDelete('CASCADE');
    t.timestamps(true, true);
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('ticket_attachments');
  await knex.schema.dropTableIfExists('ticket_messages');
  await knex.schema.dropTableIfExists('tickets');
  await knex.schema.dropTableIfExists('application_status_history');
  await knex.schema.dropTableIfExists('job_applications');
  await knex.schema.dropTableIfExists('job_vacancies');
  await knex.schema.dropTableIfExists('leave_requests');
  await knex.schema.dropTableIfExists('leave_balances');
  await knex.schema.dropTableIfExists('leave_types');
  await knex.schema.dropTableIfExists('employee_documents');
  await knex.schema.alterTable('departments', (t) => {
    t.dropForeign(['manager_employee_id']);
  });
  await knex.schema.alterTable('employees', (t) => {
    t.dropForeign(['manager_id']);
  });
  await knex.schema.dropTableIfExists('employees');
  await knex.schema.dropTableIfExists('positions');
  await knex.schema.dropTableIfExists('departments');
  await knex.schema.alterTable('enquiries', (t) => {
    t.dropColumn('assigned_to');
    t.dropColumn('is_spam');
    t.dropColumn('converted_ticket_id');
  });
  await knex.schema.alterTable('insights', (t) => {
    t.dropColumn('author_id');
    t.dropColumn('tags');
    t.dropColumn('deleted_at');
  });
  await knex.schema.dropTableIfExists('audit_logs');
  await knex.schema.dropTableIfExists('notifications');
  await knex.schema.dropTableIfExists('private_files');
  await knex.schema.dropTableIfExists('auth_tokens');
  await knex.schema.dropTableIfExists('user_roles');
  await knex.schema.dropTableIfExists('role_capabilities');
  await knex.schema.dropTableIfExists('capabilities');
  await knex.schema.dropTableIfExists('roles');
  await knex.schema.alterTable('users', (t) => {
    t.dropColumn('phone');
    t.dropColumn('email_verified_at');
    t.dropColumn('status');
    t.dropColumn('avatar_media_id');
    t.dropColumn('last_login_at');
    t.dropColumn('legacy_role');
  });
};
