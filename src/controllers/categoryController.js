const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const Category = require('../models/categoryModel');
const Task = require('../models/taskModel');

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create({
    userId: req.user.id,
    name: req.body.name
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category
  });
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ userId: req.user.id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: categories
  });
});

const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  if (category.userId !== req.user.id) {
    throw new AppError('Forbidden: Access to this category is denied', 403);
  }

  res.status(200).json({
    success: true,
    data: category
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  if (category.userId !== req.user.id) {
    throw new AppError('Forbidden: Access to this category is denied', 403);
  }

  category.name = req.body.name;
  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    data: category
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  if (category.userId !== req.user.id) {
    throw new AppError('Forbidden: Access to this category is denied', 403);
  }

  await category.deleteOne();
  await Task.updateMany(
    { userId: req.user.id, categoryId: category._id },
    { $set: { categoryId: null } }
  );

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully'
  });
});

module.exports = {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory
};
