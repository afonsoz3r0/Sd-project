const tasksService = require('../services/tasks.service');

class TasksController {
  async getAll(req, res, next) {
    try {
      const { project_id } = req.query;
      const tasks = await tasksService.getAll(project_id);
      res.json(tasks);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const task = await tasksService.getById(id);
      res.json(task);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const task = await tasksService.create(req.body);
      res.status(201).json(task);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const task = await tasksService.update(id, req.body);
      res.json(task);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const result = await tasksService.delete(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TasksController();

