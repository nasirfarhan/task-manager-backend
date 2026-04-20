const express = require('express');
const {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { createCategoryValidation, updateCategoryValidation } = require('../validators/categoryValidation');

const router = express.Router();

router.use(protect);

router.post('/', createCategoryValidation, validateRequest, createCategory);
router.get('/', getCategories);
router.get('/:id', getCategoryById);
router.patch('/:id', updateCategoryValidation, validateRequest, updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;
