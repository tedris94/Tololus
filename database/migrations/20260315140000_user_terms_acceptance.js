/**
 * Record Terms of Use acceptance at registration without overwriting later silently.
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.schema.alterTable('users', (t) => {
    t.string('terms_version', 20).nullable();
    t.timestamp('terms_accepted_at').nullable();
    t.string('privacy_version', 20).nullable();
    t.timestamp('privacy_accepted_at').nullable();
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.alterTable('users', (t) => {
    t.dropColumn('terms_version');
    t.dropColumn('terms_accepted_at');
    t.dropColumn('privacy_version');
    t.dropColumn('privacy_accepted_at');
  });
};
