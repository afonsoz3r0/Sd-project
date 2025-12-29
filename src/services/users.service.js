const db = require('../db/knex');

class UsersService {
  async getAll() {
    return await db('users')
      .select('id', 'email', 'name', 'role', 'created_at', 'updated_at')
      .orderBy('created_at', 'desc');
  }

  async getById(id) {
    const user = await db('users')
      .where({ id })
      .select('id', 'email', 'name', 'role', 'created_at', 'updated_at')
      .first();

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async update(id, data) {
    const [user] = await db('users')
      .where({ id })
      .update({
        ...data,
        updated_at: db.fn.now(),
      })
      .returning(['id', 'email', 'name', 'role', 'created_at', 'updated_at']);

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async delete(id) {
    const deleted = await db('users').where({ id }).del();
    if (!deleted) {
      throw new Error('User not found');
    }
    return { message: 'User deleted successfully' };
  }
}

module.exports = new UsersService();

