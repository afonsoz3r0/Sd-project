/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // Check if team already exists
  let team = await knex('teams').where({ name: 'Development Team' }).first();
  
  if (!team) {
    // Insert team
    const teams = await knex('teams').insert([
      {
        id: '660e8400-e29b-41d4-a716-446655440001',
        name: 'Development Team',
      },
    ]).returning(['id', 'name']);
    team = teams[0];
  }

  // Get users
  const viewUser = await knex('users').where({ email: 'view@example.com' }).first();
  const editUser = await knex('users').where({ email: 'edit@example.com' }).first();
  const adminUser = await knex('users').where({ email: 'admin@example.com' }).first();

  if (!viewUser || !editUser || !adminUser) {
    throw new Error('Users must be seeded before teams');
  }

  // Delete existing team members for this team
  await knex('team_members').where({ team_id: team.id }).del();

  // Add team members
  await knex('team_members').insert([
    {
      team_id: team.id,
      user_id: viewUser.id,
    },
    {
      team_id: team.id,
      user_id: editUser.id,
    },
    {
      team_id: team.id,
      user_id: adminUser.id,
    },
  ]);

  return [team];
};
