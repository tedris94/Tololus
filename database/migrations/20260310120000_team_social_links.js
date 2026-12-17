/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.schema.alterTable('team_members', (t) => {
    t.string('facebook', 255).nullable().after('linkedin');
    t.string('youtube', 255).nullable().after('facebook');
    t.string('twitter', 255).nullable().after('youtube');
    t.string('instagram', 255).nullable().after('twitter');
    t.string('github', 255).nullable().after('instagram');
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.alterTable('team_members', (t) => {
    t.dropColumn('facebook');
    t.dropColumn('youtube');
    t.dropColumn('twitter');
    t.dropColumn('instagram');
    t.dropColumn('github');
  });
};
