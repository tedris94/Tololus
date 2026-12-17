/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable('users', (t) => {
    t.increments('id').primary();
    t.string('name', 120).notNullable();
    t.string('email', 190).notNullable().unique();
    t.string('password_hash', 255).notNullable();
    t.enum('role', ['super_admin', 'admin']).notNullable().defaultTo('admin');
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('businesses', (t) => {
    t.increments('id').primary();
    t.string('slug', 120).notNullable().unique();
    t.string('name', 160).notNullable();
    t.string('sector_label', 120).notNullable();
    t.text('summary').notNullable();
    t.text('overview').notNullable();
    t.json('focus_items');
    t.json('value_points');
    t.integer('sort_order').notNullable().defaultTo(0);
    t.boolean('published').notNullable().defaultTo(true);
    t.string('seo_title', 200);
    t.string('seo_description', 300);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('page_sections', (t) => {
    t.increments('id').primary();
    t.string('page_key', 80).notNullable();
    t.string('section_key', 80).notNullable();
    t.string('title', 255);
    t.text('body');
    t.json('meta');
    t.integer('sort_order').notNullable().defaultTo(0);
    t.boolean('published').notNullable().defaultTo(true);
    t.timestamps(true, true);
    t.index(['page_key', 'section_key']);
  });

  await knex.schema.createTable('media', (t) => {
    t.increments('id').primary();
    t.string('filename', 255).notNullable();
    t.string('original_name', 255);
    t.string('path', 500).notNullable();
    t.string('mime', 100);
    t.integer('size');
    t.string('alt', 255);
    t.integer('uploaded_by').unsigned().references('id').inTable('users').onDelete('SET NULL');
    t.timestamps(true, true);
  });

  await knex.schema.createTable('insights', (t) => {
    t.increments('id').primary();
    t.string('slug', 160).notNullable().unique();
    t.string('title', 255).notNullable();
    t.string('category', 120).notNullable();
    t.text('excerpt').notNullable();
    t.text('body').notNullable();
    t.integer('cover_media_id').unsigned().references('id').inTable('media').onDelete('SET NULL');
    t.boolean('published').notNullable().defaultTo(true);
    t.timestamp('published_at').defaultTo(knex.fn.now());
    t.string('seo_title', 200);
    t.string('seo_description', 300);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('faqs', (t) => {
    t.increments('id').primary();
    t.string('question', 500).notNullable();
    t.text('answer').notNullable();
    t.string('category', 120);
    t.integer('sort_order').notNullable().defaultTo(0);
    t.boolean('published').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('testimonials', (t) => {
    t.increments('id').primary();
    t.text('quote').notNullable();
    t.string('author', 120).notNullable();
    t.string('role', 160);
    t.string('location', 120);
    t.integer('sort_order').notNullable().defaultTo(0);
    t.boolean('published').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('enquiries', (t) => {
    t.increments('id').primary();
    t.string('name', 120).notNullable();
    t.string('email', 190).notNullable();
    t.string('phone', 40);
    t.string('organization', 160);
    t.string('business_division', 120).notNullable();
    t.string('enquiry_type', 80).notNullable();
    t.string('subject', 200).notNullable();
    t.text('message').notNullable();
    t.enum('status', ['new', 'pending', 'in_progress', 'completed', 'archived']).notNullable().defaultTo('new');
    t.boolean('privacy_accepted').notNullable().defaultTo(false);
    t.string('ip', 64);
    t.timestamps(true, true);
    t.index(['status', 'created_at']);
    t.index(['email']);
  });

  await knex.schema.createTable('enquiry_notes', (t) => {
    t.increments('id').primary();
    t.integer('enquiry_id').unsigned().notNullable().references('id').inTable('enquiries').onDelete('CASCADE');
    t.integer('admin_id').unsigned().references('id').inTable('users').onDelete('SET NULL');
    t.text('note').notNullable();
    t.timestamps(true, true);
  });

  await knex.schema.createTable('settings', (t) => {
    t.increments('id').primary();
    t.string('key', 120).notNullable().unique();
    t.text('value').notNullable();
    t.timestamps(true, true);
  });

  await knex.schema.createTable('navigation_items', (t) => {
    t.increments('id').primary();
    t.string('label', 120).notNullable();
    t.string('href', 255).notNullable();
    t.integer('parent_id').unsigned().nullable();
    t.enum('location', ['header', 'footer']).notNullable().defaultTo('header');
    t.integer('sort_order').notNullable().defaultTo(0);
    t.boolean('published').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });

  await knex.schema.createTable('activity_logs', (t) => {
    t.increments('id').primary();
    t.integer('admin_id').unsigned().references('id').inTable('users').onDelete('SET NULL');
    t.string('action', 80).notNullable();
    t.string('entity', 80).notNullable();
    t.string('entity_id', 80);
    t.text('meta');
    t.timestamps(true, true);
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('activity_logs');
  await knex.schema.dropTableIfExists('navigation_items');
  await knex.schema.dropTableIfExists('settings');
  await knex.schema.dropTableIfExists('enquiry_notes');
  await knex.schema.dropTableIfExists('enquiries');
  await knex.schema.dropTableIfExists('testimonials');
  await knex.schema.dropTableIfExists('faqs');
  await knex.schema.dropTableIfExists('insights');
  await knex.schema.dropTableIfExists('media');
  await knex.schema.dropTableIfExists('page_sections');
  await knex.schema.dropTableIfExists('businesses');
  await knex.schema.dropTableIfExists('users');
};
