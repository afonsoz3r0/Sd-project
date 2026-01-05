const express = require('express');
const router = express.Router();
const teamsController = require('../controllers/teams.controller');
const { createTeamValidator, updateTeamValidator, teamIdValidator, addMemberValidator } = require('../validators/teams.validator');
const handleValidationErrors = require('../middlewares/validation');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/teams:
 *   get:
 *     summary: Get all teams
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of teams
 */
router.get('/', requireRole('VIEW', 'EDIT', 'ADMIN'), (req, res, next) => {
  teamsController.getAll(req, res, next);
});

/**
 * @swagger
 * /api/teams:
 *   post:
 *     summary: Create a new team
 *     tags: [Teams]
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
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Team created
 */
router.post('/', createTeamValidator, handleValidationErrors, requireRole('EDIT', 'ADMIN'), (req, res, next) => {
  teamsController.create(req, res, next);
});

/**
 * @swagger
 * /api/teams/{id}:
 *   get:
 *     summary: Get team by ID
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Team UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Team details
 *       404:
 *         description: Team not found
 */
router.get('/:id', teamIdValidator, handleValidationErrors, requireRole('VIEW', 'EDIT', 'ADMIN'), (req, res, next) => {
  teamsController.getById(req, res, next);
});

/**
 * @swagger
 * /api/teams/{id}:
 *   put:
 *     summary: Update team
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Team UUID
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
 *     responses:
 *       200:
 *         description: Team updated
 *       404:
 *         description: Team not found
 */
router.put('/:id', teamIdValidator, updateTeamValidator, handleValidationErrors, requireRole('EDIT', 'ADMIN'), (req, res, next) => {
  teamsController.update(req, res, next);
});

/**
 * @swagger
 * /api/teams/{id}:
 *   delete:
 *     summary: Delete team
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Team UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Team deleted
 *       404:
 *         description: Team not found
 */
router.delete('/:id', teamIdValidator, handleValidationErrors, requireRole('ADMIN'), (req, res, next) => {
  teamsController.delete(req, res, next);
});

/**
 * @swagger
 * /api/teams/{id}/members:
 *   post:
 *     summary: Add member to team
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Team UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *             properties:
 *               user_id:
 *                 type: string
 *                 format: uuid
 *               role:
 *                 type: string
 *                 enum: [member, lead, admin]
 *     responses:
 *       201:
 *         description: Member added
 */
router.post('/:id/members', teamIdValidator, addMemberValidator, handleValidationErrors, requireRole('EDIT', 'ADMIN'), (req, res, next) => {
  teamsController.addMember(req, res, next);
});

/**
 * @swagger
 * /api/teams/{id}/members/{userId}:
 *   delete:
 *     summary: Remove member from team
 *     tags: [Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Team UUID
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: userId
 *         required: true
 *         description: User UUID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Member removed
 */
router.delete('/:id/members/:userId', teamIdValidator, handleValidationErrors, requireRole('EDIT', 'ADMIN'), (req, res, next) => {
  teamsController.removeMember(req, res, next);
});

module.exports = router;

