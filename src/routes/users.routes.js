const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users.controller');
const { updateUserValidator, userIdValidator } = require('../validators/users.validator');
const handleValidationErrors = require('../middlewares/validation');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 */
router.get('/', requireRole('VIEW', 'EDIT', 'ADMIN'), (req, res, next) => {
  usersController.getAll(req, res, next);
});

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: User UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: User details
 *       404:
 *         description: User not found
 */
router.get('/:id', userIdValidator, handleValidationErrors, requireRole('VIEW', 'EDIT', 'ADMIN'), (req, res, next) => {
  usersController.getById(req, res, next);
});

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: User UUID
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
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: User updated
 *       404:
 *         description: User not found
 */
router.put('/:id', userIdValidator, updateUserValidator, handleValidationErrors, requireRole('ADMIN'), (req, res, next) => {
  usersController.update(req, res, next);
});

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: User UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: User deleted
 *       404:
 *         description: User not found
 */
router.delete('/:id', userIdValidator, handleValidationErrors, requireRole('ADMIN'), (req, res, next) => {
  usersController.delete(req, res, next);
});

module.exports = router;

