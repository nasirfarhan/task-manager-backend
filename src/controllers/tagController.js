const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const Tag = require('../models/tagModel');
const Task = require('../models/taskModel');

const createTag = asyncHandler(async (req, res) => {
  const tag = await Tag.create({
    userId: req.user.id,
    name: req.body.name
  });

  res.status(201).json({
    success: true,
    message: 'Tag created successfully',
    data: tag
  });
});

const getTags = asyncHandler(async (req, res) => {
  const tags = await Tag.find({ userId: req.user.id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: tags
  });
});

const getTagById = asyncHandler(async (req, res) => {
  const tag = await Tag.findById(req.params.id);

  if (!tag) {
    throw new AppError('Tag not found', 404);
  }

  if (tag.userId !== req.user.id) {
    throw new AppError('Forbidden: Access to this tag is denied', 403);
  }

  res.status(200).json({
    success: true,
    data: tag
  });
});

const updateTag = asyncHandler(async (req, res) => {
  const tag = await Tag.findById(req.params.id);

  if (!tag) {
    throw new AppError('Tag not found', 404);
  }

  if (tag.userId !== req.user.id) {
    throw new AppError('Forbidden: Access to this tag is denied', 403);
  }

  tag.name = req.body.name;
  await tag.save();

  res.status(200).json({
    success: true,
    message: 'Tag updated successfully',
    data: tag
  });
});

const deleteTag = asyncHandler(async (req, res) => {
  const tag = await Tag.findById(req.params.id);

  if (!tag) {
    throw new AppError('Tag not found', 404);
  }

  if (tag.userId !== req.user.id) {
    throw new AppError('Forbidden: Access to this tag is denied', 403);
  }

  await tag.deleteOne();
  await Task.updateMany(
    { userId: req.user.id, tagIds: tag._id },
    { $pull: { tagIds: tag._id } }
  );

  res.status(200).json({
    success: true,
    message: 'Tag deleted successfully'
  });
});

module.exports = {
  createTag,
  getTags,
  getTagById,
  updateTag,
  deleteTag
};
