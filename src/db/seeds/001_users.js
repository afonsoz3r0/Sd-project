const { hashPassword } = require('../../utils/password');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries (in correct order due to foreign keys)
  // Use try/catch to handle cases where tables don't exist yet
  try {
    await knex('tasks').del();
  } catch (e) {
    // Table doesn't exist, skip
  }
  
  try {
    await knex('projects').del();
  } catch (e) {
    // Table doesn't exist, skip
  }
  
  try {
    await knex('team_members').del();
  } catch (e) {
    // Table doesn't exist, skip
  }
  
  try {
    await knex('teams').del();
  } catch (e) {
    // Table doesn't exist, skip
  }
  
  try {
    await knex('users').del();
  } catch (e) {
    // Table doesn't exist, skip
  }
  
  // Insert users with UUIDs
  const users = await knex('users').insert([
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      email: 'view@example.com',
      password_sha256: hashPassword('password123'),
      name: 'View User',
      role: 'VIEW',
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      email: 'edit@example.com',
      password_sha256: hashPassword('password123'),
      name: 'Edit User',
      role: 'EDIT',
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440003',
      email: 'admin@example.com',
      password_sha256: hashPassword('password123'),
      name: 'Admin User',
      role: 'ADMIN',
    },
  ]).returning(['id', 'email', 'name', 'role']);

  return users;
};
