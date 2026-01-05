const express = require('express');
const router = express.Router();
const projectsController = require('../controllers/projects.controller');
const { createProjectValidator, updateProjectValidator, projectIdValidator, projectQueryValidator } = require('../validators/projects.validator');
const handleValidationErrors = require('../middlewares/validation');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/projects:
 *   get:
 *     summary: Get all projects
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: team_id
 *         description: Filter by team UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of projects
 */
router.get('/', projectQueryValidator, handleValidationErrors, requireRole('VIEW', 'EDIT', 'ADMIN'), (req, res, next) => {
  projectsController.getAll(req, res, next);
});

/**
 * @swagger
 * /api/projects:
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - project_id
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               team_id:
 *                 type: string
 *                 format: uuid
 *               status:
 *                 type: string
 *                 enum: [planning, active, on_hold, completed, cancelled]
 *     responses:
 *       201:
 *         description: Project created
 */
router.post('/', createProjectValidator, handleValidationErrors, requireRole('EDIT', 'ADMIN'), (req, res, next) => {
  projectsController.create(req, res, next);
});

/**
 * @swagger
 * /api/projects/{id}:
 *   get:
 *     summary: Get project by ID
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Project UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Project details
 *       404:
 *         description: Project not found
 */
router.get('/:id', projectIdValidator, handleValidationErrors, requireRole('VIEW', 'EDIT', 'ADMIN'), (req, res, next) => {
  projectsController.getById(req, res, next);
});

/**
 * @swagger
 * /api/projects/{id}:
 *   put:
 *     summary: Update project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Project UUID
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
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [planning, active, on_hold, completed, cancelled]
 *     responses:
 *       200:
 *         description: Project updated
 *       404:
 *         description: Project not found
 */
router.put('/:id', projectIdValidator, updateProjectValidator, handleValidationErrors, requireRole('EDIT', 'ADMIN'), (req, res, next) => {
  projectsController.update(req, res, next);
});

/**
 * @swagger
 * /api/projects/{id}:
 *   delete:
 *     summary: Delete project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Project UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Project deleted
 *       404:
 *         description: Project not found
 */
router.delete('/:id', projectIdValidator, handleValidationErrors, requireRole('ADMIN'), (req, res, next) => {
  projectsController.delete(req, res, next);
});

module.exports = router;

