const { body } = require('express-validator');

const allowedStatuses = ['pending', 'completed'];

const createTaskValidation = [
  body('title').isString().trim().notEmpty().withMessage('Title is required'),
  body('description').optional().isString().withMessage('Description must be a string'),
  body('dueDate').isISO8601().withMessage('Valid dueDate is required in ISO format').toDate(),
  body('status')
    .optional()
    .isIn(allowedStatuses)
    .withMessage('Status must be either pending or completed')
];

const updateTaskValidation = [
  body().custom((value) => {
    const updatableFields = ['title', 'description', 'dueDate', 'status'];
    const hasAtLeastOneField = updatableFields.some((field) => field in value);

    if (!hasAtLeastOneField) {
      throw new Error('At least one updatable field is required');
    }

    return true;
  }),
  body('title').optional().isString().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().isString().withMessage('Description must be a string'),
  body('dueDate').optional().isISO8601().withMessage('dueDate must be in ISO format').toDate(),
  body('status')
    .optional()
    .isIn(allowedStatuses)
    .withMessage('Status must be either pending or completed')
];

module.exports = {
  createTaskValidation,
  updateTaskValidation
};
