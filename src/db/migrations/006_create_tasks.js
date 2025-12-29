/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable('tasks', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('project_id').notNullable().references('id').inTable('projects').onDelete('CASCADE');
    table.uuid('assigned_user_id').nullable().references('id').inTable('users').onDelete('SET NULL');
    table.string('title').notNullable();
    table.text('description').nullable();
    table.string('status').notNullable().defaultTo('TODO');
    table.integer('priority').notNullable().defaultTo(3);
    table.date('due_date').nullable();
    table.timestamps(true, true);
  });
  
  // Add constraints if they don't exist
  const statusConstraintExists = await knex.raw(`
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'tasks_status_check'
  `);
  
  const priorityConstraintExists = await knex.raw(`
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'tasks_priority_check'
  `);
  
  if (statusConstraintExists.rows.length === 0) {
    await knex.raw(`
      ALTER TABLE tasks 
      ADD CONSTRAINT tasks_status_check 
      CHECK (status IN ('TODO', 'DOING', 'DONE'))
    `);
  }
  
  if (priorityConstraintExists.rows.length === 0) {
    await knex.raw(`
      ALTER TABLE tasks 
      ADD CONSTRAINT tasks_priority_check 
      CHECK (priority >= 1 AND priority <= 5)
    `);
  }
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.raw(`
    ALTER TABLE tasks 
    DROP CONSTRAINT IF EXISTS tasks_status_check
  `);
  await knex.raw(`
    ALTER TABLE tasks 
    DROP CONSTRAINT IF EXISTS tasks_priority_check
  `);
  await knex.schema.dropTableIfExists('tasks');
};
