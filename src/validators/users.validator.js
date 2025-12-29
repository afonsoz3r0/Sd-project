const { body, param } = require('express-validator');

const updateUserValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Email must be valid')
    .normalizeEmail(),
  body('role')
    .optional()
    .isIn(['VIEW', 'EDIT', 'ADMIN'])
    .withMessage('Role must be one of: VIEW, EDIT, ADMIN'),
];

const userIdValidator = [
  param('id')
    .isUUID()
    .withMessage('User ID must be a valid UUID'),
];

module.exports = {
  updateUserValidator,
  userIdValidator,
};
