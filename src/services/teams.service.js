const db = require('../db/knex');

class TeamsService {
  async getAll() {
    return await db('teams')
      .select('*')
      .orderBy('created_at', 'desc');
  }

  async getById(id) {
    const team = await db('teams').where({ id }).first();
    if (!team) {
      throw new Error('Team not found');
    }

    // Get team members
    const members = await db('team_members')
      .join('users', 'team_members.user_id', 'users.id')
      .where('team_members.team_id', id)
      .select('users.id', 'users.email', 'users.name', 'team_members.role');

    return {
      ...team,
      members,
    };
  }

  async create(data) {
    const [team] = await db('teams')
      .insert(data)
      .returning('*');

    return team;
  }

  async update(id, data) {
    const [team] = await db('teams')
      .where({ id })
      .update({
        ...data,
        updated_at: db.fn.now(),
      })
      .returning('*');

    if (!team) {
      throw new Error('Team not found');
    }

    return team;
  }

  async delete(id) {
    const deleted = await db('teams').where({ id }).del();
    if (!deleted) {
      throw new Error('Team not found');
    }
    return { message: 'Team deleted successfully' };
  }

  async addMember(teamId, userId, role = 'member') {
    const [member] = await db('team_members')
      .insert({
        team_id: teamId,
        user_id: userId,
        role,
      })
      .returning('*');

    return member;
  }

  async removeMember(teamId, userId) {
    const deleted = await db('team_members')
      .where({ team_id: teamId, user_id: userId })
      .del();

    if (!deleted) {
      throw new Error('Member not found in team');
    }

    return { message: 'Member removed successfully' };
  }
}

module.exports = new TeamsService();

