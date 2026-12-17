/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  const existing = await knex('navigation_items').where({ href: '/careers', location: 'header' }).first();
  if (!existing) {
    await knex('navigation_items').insert({
      label: 'Careers',
      href: '/careers',
      location: 'header',
      sort_order: 7,
      published: true,
    });
  }
  const footer = await knex('navigation_items').where({ href: '/careers', location: 'footer' }).first();
  if (!footer) {
    await knex('navigation_items').insert({
      label: 'Careers',
      href: '/careers',
      location: 'footer',
      sort_order: 5,
      published: true,
    });
  }
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex('navigation_items').where({ href: '/careers' }).del();
};
