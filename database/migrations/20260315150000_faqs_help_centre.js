/**
 * FAQ help-centre fields: slug, keywords, related link.
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.schema.alterTable('faqs', (t) => {
    t.string('slug', 180).nullable().unique();
    t.string('keywords', 500).nullable();
    t.string('related_link', 255).nullable();
    t.string('related_label', 120).nullable();
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.alterTable('faqs', (t) => {
    t.dropColumn('slug');
    t.dropColumn('keywords');
    t.dropColumn('related_link');
    t.dropColumn('related_label');
  });
};
