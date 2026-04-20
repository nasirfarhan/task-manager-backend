const { body } = require('express-validator');

const createTagValidation = [body('name').isString().trim().notEmpty().withMessage('Tag name is required')];

const updateTagValidation = [body('name').isString().trim().notEmpty().withMessage('Tag name is required')];

module.exports = {
  createTagValidation,
  updateTagValidation
};
