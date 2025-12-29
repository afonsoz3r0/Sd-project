const projectsService = require('../services/projects.service');

class ProjectsController {
  async getAll(req, res, next) {
    try {
      const { team_id } = req.query;
      const projects = await projectsService.getAll(team_id);
      res.json(projects);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const project = await projectsService.getById(id);
      res.json(project);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const project = await projectsService.create(req.body);
      res.status(201).json(project);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const project = await projectsService.update(id, req.body);
      res.json(project);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const result = await projectsService.delete(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProjectsController();

