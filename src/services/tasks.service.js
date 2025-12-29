const db = require('../db/knex');

class TasksService {
  async getAll(projectId = null) {
    let query = db('tasks').select('*');

    if (projectId) {
      query = query.where({ project_id: projectId });
    }

    return await query.orderBy('created_at', 'desc');
  }

  async getById(id) {
    const task = await db('tasks').where({ id }).first();
    if (!task) {
      throw new Error('Task not found');
    }

    // Get assigned user
    if (task.assigned_user_id) {
      const user = await db('users')
        .where({ id: task.assigned_user_id })
        .select('id', 'email', 'name', 'role')
        .first();
      task.assigned_user = user;
    }

    // Get project
    if (task.project_id) {
      const project = await db('projects')
        .where({ id: task.project_id })
        .select('id', 'name', 'description')
        .first();
      task.project = project;
    }

    return task;
  }

  async create(data) {
    const [task] = await db('tasks')
      .insert(data)
      .returning('*');

    return task;
  }

  async update(id, data) {
    const [task] = await db('tasks')
      .where({ id })
      .update({
        ...data,
        updated_at: db.fn.now(),
      })
      .returning('*');

    if (!task) {
      throw new Error('Task not found');
    }

    return task;
  }

  async delete(id) {
    const deleted = await db('tasks').where({ id }).del();
    if (!deleted) {
      throw new Error('Task not found');
    }
    return { message: 'Task deleted successfully' };
  }
}

module.exports = new TasksService();

