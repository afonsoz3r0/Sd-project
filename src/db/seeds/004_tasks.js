/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // Get project
  const project = await knex('projects').where({ name: 'API Development Project' }).first();
  
  if (!project) {
    throw new Error('Project must be seeded before tasks');
  }

  // Get users
  const editUser = await knex('users').where({ email: 'edit@example.com' }).first();
  const adminUser = await knex('users').where({ email: 'admin@example.com' }).first();

  if (!editUser || !adminUser) {
    throw new Error('Users must be seeded before tasks');
  }

  // Delete existing tasks for this project
  await knex('tasks').where({ project_id: project.id }).del();

  // Insert tasks
  await knex('tasks').insert([
    {
      id: '880e8400-e29b-41d4-a716-446655440001',
      project_id: project.id,
      assigned_user_id: editUser.id,
      title: 'Setup database schema',
      description: 'Create all necessary database tables with UUIDs',
      status: 'DONE',
      priority: 5,
      due_date: new Date('2024-01-15'),
    },
    {
      id: '880e8400-e29b-41d4-a716-446655440002',
      project_id: project.id,
      assigned_user_id: editUser.id,
      title: 'Implement authentication',
      description: 'JWT authentication system with role-based access',
      status: 'DOING',
      priority: 5,
      due_date: new Date('2024-02-01'),
    },
    {
      id: '880e8400-e29b-41d4-a716-446655440003',
      project_id: project.id,
      assigned_user_id: adminUser.id,
      title: 'Create API documentation',
      description: 'Swagger documentation for all endpoints',
      status: 'TODO',
      priority: 3,
      due_date: new Date('2024-02-15'),
    },
    {
      id: '880e8400-e29b-41d4-a716-446655440004',
      project_id: project.id,
      assigned_user_id: null,
      title: 'Write unit tests',
      description: 'Unit tests for services and controllers',
      status: 'TODO',
      priority: 2,
      due_date: new Date('2024-03-01'),
    },
    {
      id: '880e8400-e29b-41d4-a716-446655440005',
      project_id: project.id,
      assigned_user_id: adminUser.id,
      title: 'Deploy to production',
      description: 'Setup CI/CD and deploy to production environment',
      status: 'TODO',
      priority: 4,
      due_date: new Date('2024-03-15'),
    },
  ]);
};
