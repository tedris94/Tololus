/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable('team_members', (t) => {
    t.increments('id').primary();
    t.string('name', 120).notNullable();
    t.string('role', 160).notNullable();
    t.text('bio').notNullable();
    t.string('photo_url', 500);
    t.string('email', 190);
    t.string('linkedin', 255);
    t.integer('sort_order').notNullable().defaultTo(0);
    t.boolean('published').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('team_members');
};
