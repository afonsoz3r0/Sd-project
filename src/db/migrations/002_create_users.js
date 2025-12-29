/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name').notNullable();
    table.string('email').notNullable().unique();
    table.string('password_sha256').notNullable();
    table.string('role').notNullable().defaultTo('VIEW');
    table.timestamps(true, true);
  });
  
  // Add constraint if it doesn't exist
  const constraintExists = await knex.raw(`
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'users_role_check'
  `);
  
  if (constraintExists.rows.length === 0) {
    await knex.raw(`
      ALTER TABLE users 
      ADD CONSTRAINT users_role_check 
      CHECK (role IN ('VIEW', 'EDIT', 'ADMIN'))
    `);
  }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.raw(`
    ALTER TABLE users 
    DROP CONSTRAINT IF EXISTS users_role_check
  `);
  await knex.schema.dropTableIfExists('users');
};
