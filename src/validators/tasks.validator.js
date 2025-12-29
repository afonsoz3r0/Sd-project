const { body, param, query } = require('express-validator');

const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ min: 2 })
    .withMessage('Task title must be at least 2 characters long'),
  body('description')
    .optional()
    .trim(),
  body('project_id')
    .isUUID()
    .withMessage('Project ID must be a valid UUID'),
  body('assigned_user_id')
    .optional()
    .isUUID()
    .withMessage('Assigned user ID must be a valid UUID'),
  body('status')
    .optional()
    .isIn(['TODO', 'DOING', 'DONE'])
    .withMessage('Status must be one of: TODO, DOING, DONE'),
  body('priority')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Priority must be an integer between 1 and 5'),
  body('due_date')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid ISO 8601 date'),
];

const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Task title must be at least 2 characters long'),
  body('description')
    .optional()
    .trim(),
  body('status')
    .optional()
    .isIn(['TODO', 'DOING', 'DONE'])
    .withMessage('Status must be one of: TODO, DOING, DONE'),
  body('priority')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Priority must be an integer between 1 and 5'),
  body('assigned_user_id')
    .optional()
    .isUUID()
    .withMessage('Assigned user ID must be a valid UUID'),
  body('due_date')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid ISO 8601 date'),
];

const taskIdValidator = [
  param('id')
    .isUUID()
    .withMessage('Task ID must be a valid UUID'),
];

const taskQueryValidator = [
  query('project_id')
    .optional()
    .isUUID()
    .withMessage('Project ID must be a valid UUID'),
];

module.exports = {
  createTaskValidator,
  updateTaskValidator,
  taskIdValidator,
  taskQueryValidator,
};
