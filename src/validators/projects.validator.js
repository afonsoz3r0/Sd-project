const { body, param, query } = require('express-validator');

const createProjectValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Project name is required')
    .isLength({ min: 2 })
    .withMessage('Project name must be at least 2 characters long'),
  body('description')
    .optional()
    .trim(),
  body('team_id')
    .isUUID()
    .withMessage('Team ID must be a valid UUID'),
];

const updateProjectValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Project name must be at least 2 characters long'),
  body('description')
    .optional()
    .trim(),
];

const projectIdValidator = [
  param('id')
    .isUUID()
    .withMessage('Project ID must be a valid UUID'),
];

const projectQueryValidator = [
  query('team_id')
    .optional()
    .isUUID()
    .withMessage('Team ID must be a valid UUID'),
];

module.exports = {
  createProjectValidator,
  updateProjectValidator,
  projectIdValidator,
  projectQueryValidator,
};
