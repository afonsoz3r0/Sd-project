/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // Get team
  const team = await knex('teams').where({ name: 'Development Team' }).first();
  
  if (!team) {
    throw new Error('Team must be seeded before projects');
  }

  // Check if project already exists
  let project = await knex('projects').where({ name: 'API Development Project' }).first();
  
  if (!project) {
    // Insert project
    const projects = await knex('projects').insert([
      {
        id: '770e8400-e29b-41d4-a716-446655440001',
        team_id: team.id,
        name: 'API Development Project',
        description: 'Main API development project with REST endpoints',
      },
    ]).returning(['id', 'name', 'team_id']);
    project = projects[0];
  }

  return [project];
};
