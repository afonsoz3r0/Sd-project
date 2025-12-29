const teamsService = require('../services/teams.service');

class TeamsController {
  async getAll(req, res, next) {
    try {
      const teams = await teamsService.getAll();
      res.json(teams);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const team = await teamsService.getById(id);
      res.json(team);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const team = await teamsService.create(req.body);
      res.status(201).json(team);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const team = await teamsService.update(id, req.body);
      res.json(team);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const result = await teamsService.delete(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async addMember(req, res, next) {
    try {
      const { id } = req.params;
      const { user_id, role } = req.body;
      const member = await teamsService.addMember(id, user_id, role);
      res.status(201).json(member);
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req, res, next) {
    try {
      const { id, userId } = req.params;
      const result = await teamsService.removeMember(id, userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TeamsController();

