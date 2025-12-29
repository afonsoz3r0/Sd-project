const db = require('../db/knex');

class ProjectsService {
  async getAll(teamId = null) {
    let query = db('projects').select('*');

    if (teamId) {
      query = query.where({ team_id: teamId });
    }

    return await query.orderBy('created_at', 'desc');
  }

  async getById(id) {
    const project = await db('projects').where({ id }).first();
    if (!project) {
      throw new Error('Project not found');
    }

    // Get project team
    if (project.team_id) {
      const team = await db('teams').where({ id: project.team_id }).first();
      project.team = team;
    }

    // Get tasks count
    const tasksCount = await db('tasks')
      .where({ project_id: id })
      .count('id as count')
      .first();

    project.tasks_count = parseInt(tasksCount.count);

    return project;
  }

  async create(data) {
    const [project] = await db('projects')
      .insert(data)
      .returning('*');

    return project;
  }

  async update(id, data) {
    const [project] = await db('projects')
      .where({ id })
      .update({
        ...data,
        updated_at: db.fn.now(),
      })
      .returning('*');

    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  }

  async delete(id) {
    const deleted = await db('projects').where({ id }).del();
    if (!deleted) {
      throw new Error('Project not found');
    }
    return { message: 'Project deleted successfully' };
  }
}

module.exports = new ProjectsService();

