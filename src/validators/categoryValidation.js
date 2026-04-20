const { body } = require('express-validator');

const createCategoryValidation = [
  body('name').isString().trim().notEmpty().withMessage('Category name is required')
];

const updateCategoryValidation = [
  body('name').isString().trim().notEmpty().withMessage('Category name is required')
];

module.exports = {
  createCategoryValidation,
  updateCategoryValidation
};
