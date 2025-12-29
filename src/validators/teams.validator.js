const { body, param } = require('express-validator');

const createTeamValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Team name is required')
    .isLength({ min: 2 })
    .withMessage('Team name must be at least 2 characters long'),
];

const updateTeamValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Team name must be at least 2 characters long'),
];

const teamIdValidator = [
  param('id')
    .isUUID()
    .withMessage('Team ID must be a valid UUID'),
];

const addMemberValidator = [
  param('id')
    .isUUID()
    .withMessage('Team ID must be a valid UUID'),
  body('user_id')
    .isUUID()
    .withMessage('User ID must be a valid UUID'),
];

module.exports = {
  createTeamValidator,
  updateTeamValidator,
  teamIdValidator,
  addMemberValidator,
};
