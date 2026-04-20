const { body, query } = require('express-validator');

const allowedStatuses = ['pending', 'completed'];

const createTaskValidation = [
  body('title').isString().trim().notEmpty().withMessage('Title is required'),
  body('description').optional().isString().withMessage('Description must be a string'),
  body('categoryId').optional({ nullable: true }).isMongoId().withMessage('categoryId must be a valid ID'),
  body('tagIds').optional().isArray().withMessage('tagIds must be an array'),
  body('tagIds.*').optional().isMongoId().withMessage('Each tagId must be a valid ID'),
  body('dueDate').isISO8601().withMessage('Valid dueDate is required in ISO format').toDate(),
  body('status')
    .optional()
    .isIn(allowedStatuses)
    .withMessage('Status must be either pending or completed')
];

const updateTaskValidation = [
  body().custom((value) => {
    const updatableFields = ['title', 'description', 'dueDate', 'status', 'categoryId', 'tagIds'];
    const hasAtLeastOneField = updatableFields.some((field) => field in value);

    if (!hasAtLeastOneField) {
      throw new Error('At least one updatable field is required');
    }

    return true;
  }),
  body('title').optional().isString().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().isString().withMessage('Description must be a string'),
  body('categoryId').optional({ nullable: true }).isMongoId().withMessage('categoryId must be a valid ID'),
  body('tagIds').optional().isArray().withMessage('tagIds must be an array'),
  body('tagIds.*').optional().isMongoId().withMessage('Each tagId must be a valid ID'),
  body('dueDate').optional().isISO8601().withMessage('dueDate must be in ISO format').toDate(),
  body('status')
    .optional()
    .isIn(allowedStatuses)
    .withMessage('Status must be either pending or completed')
];

const filterTasksValidation = [
  query('categoryId').optional().isMongoId().withMessage('categoryId must be a valid ID'),
  query('tagIds').optional().isString().withMessage('tagIds must be comma-separated IDs'),
  query('tags').optional().isString().withMessage('tags must be comma-separated names')
];

module.exports = {
  createTaskValidation,
  updateTaskValidation,
  filterTasksValidation
};
