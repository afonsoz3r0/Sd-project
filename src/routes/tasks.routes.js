const express = require('express');
const router = express.Router();
const tasksController = require('../controllers/tasks.controller');
const { createTaskValidator, updateTaskValidator, taskIdValidator, taskQueryValidator } = require('../validators/tasks.validator');
const handleValidationErrors = require('../middlewares/validation');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Get all tasks
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: project_id
 *         description: Filter by project UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of tasks
 */
router.get('/', taskQueryValidator, handleValidationErrors, requireRole('VIEW', 'EDIT', 'ADMIN'), (req, res, next) => {
  tasksController.getAll(req, res, next);
});

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - project_id
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               project_id:
 *                 type: string
 *                 format: uuid
 *               assigned_user_id:
 *                 type: string
 *                 format: uuid
 *               status:
 *                 type: string
 *                 enum: [todo, in_progress, review, done]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, urgent]
 *     responses:
 *       201:
 *         description: Task created
 */
router.post('/', createTaskValidator, handleValidationErrors, requireRole('EDIT', 'ADMIN'), (req, res, next) => {
  tasksController.create(req, res, next);
});

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Get task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Task UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Task details
 *       404:
 *         description: Task not found
 */
router.get('/:id', taskIdValidator, handleValidationErrors, requireRole('VIEW', 'EDIT', 'ADMIN'), (req, res, next) => {
  tasksController.getById(req, res, next);
});

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Update task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Task UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [todo, in_progress, review, done]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high, urgent]
 *               assigned_user_id:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Task updated
 *       404:
 *         description: Task not found
 */
router.put('/:id', taskIdValidator, updateTaskValidator, handleValidationErrors, requireRole('EDIT', 'ADMIN'), (req, res, next) => {
  tasksController.update(req, res, next);
});

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Delete task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Task UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Task deleted
 *       404:
 *         description: Task not found
 */
router.delete('/:id', taskIdValidator, handleValidationErrors, requireRole('ADMIN'), (req, res, next) => {
  tasksController.delete(req, res, next);
});

module.exports = router;

