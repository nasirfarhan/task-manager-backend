const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const Task = require('../models/taskModel');
const Category = require('../models/categoryModel');
const Tag = require('../models/tagModel');
const { scheduleReminder, cancelReminder } = require('../services/reminderScheduler');
const { sendTaskCompletedWebhook } = require('../services/analyticsWebhookService');

const taskPopulateConfig = [
  { path: 'categoryId', select: '_id name' },
  { path: 'tagIds', select: '_id name' }
];

const ensureCategoryBelongsToUser = async (categoryId, userId) => {
  if (!categoryId) {
    return;
  }

  const category = await Category.findById(categoryId);
  if (!category || category.userId !== userId) {
    throw new AppError('Invalid categoryId for this user', 400);
  }
};

const ensureTagsBelongToUser = async (tagIds, userId) => {
  if (!Array.isArray(tagIds) || tagIds.length === 0) {
    return;
  }

  const uniqueTagIds = [...new Set(tagIds.map(String))];
  const tags = await Tag.find({ _id: { $in: uniqueTagIds }, userId });
  if (tags.length !== uniqueTagIds.length) {
    throw new AppError('One or more tagIds are invalid for this user', 400);
  }
};

const getTaskFilterQuery = async (req) => {
  const filter = { userId: req.user.id };
  const requiredTagIds = [];

  if (req.query.categoryId) {
    await ensureCategoryBelongsToUser(req.query.categoryId, req.user.id);
    filter.categoryId = req.query.categoryId;
  }

  if (req.query.tagIds) {
    const tagIds = String(req.query.tagIds)
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    await ensureTagsBelongToUser(tagIds, req.user.id);
    requiredTagIds.push(...tagIds);
  }

  if (req.query.tags) {
    const tagNames = String(req.query.tags)
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    if (tagNames.length > 0) {
      const tags = await Tag.find({ userId: req.user.id, normalizedName: { $in: tagNames } });
      if (tags.length !== tagNames.length) {
        throw new AppError('One or more tag names do not exist', 400);
      }

      requiredTagIds.push(...tags.map((tag) => String(tag._id)));
    }
  }

  if (requiredTagIds.length > 0) {
    filter.tagIds = { $all: [...new Set(requiredTagIds)] };
  }

  return filter;
};

const createTask = asyncHandler(async (req, res) => {
  await ensureCategoryBelongsToUser(req.body.categoryId, req.user.id);
  await ensureTagsBelongToUser(req.body.tagIds, req.user.id);

  const task = await Task.create({
    userId: req.user.id,
    title: req.body.title,
    description: req.body.description || '',
    categoryId: req.body.categoryId || null,
    tagIds: req.body.tagIds || [],
    dueDate: req.body.dueDate,
    status: req.body.status || 'pending'
  });

  scheduleReminder(task);
  const createdTask = await Task.findById(task._id).populate(taskPopulateConfig);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: createdTask
  });
});

const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ userId: req.user.id })
    .populate(taskPopulateConfig)
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: tasks
  });
});

const filterTasks = asyncHandler(async (req, res) => {
  const filter = await getTaskFilterQuery(req);
  const tasks = await Task.find(filter).populate(taskPopulateConfig).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: tasks
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate(taskPopulateConfig);

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (task.userId !== req.user.id) {
    throw new AppError('Forbidden: Access to this task is denied', 403);
  }

  res.status(200).json({
    success: true,
    data: task
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (task.userId !== req.user.id) {
    throw new AppError('Forbidden: Access to this task is denied', 403);
  }

  const updates = {};
  const updatableFields = ['title', 'description', 'dueDate', 'status', 'categoryId', 'tagIds'];

  updatableFields.forEach((field) => {
    if (field in req.body) {
      updates[field] = req.body[field];
    }
  });

  if ('categoryId' in updates) {
    await ensureCategoryBelongsToUser(updates.categoryId, req.user.id);
  }

  if ('tagIds' in updates) {
    await ensureTagsBelongToUser(updates.tagIds, req.user.id);
  }

  const previousStatus = task.status;

  const updatedTask = await Task.findByIdAndUpdate(task._id, updates, {
    new: true,
    runValidators: true
  }).populate(taskPopulateConfig);

  if (updatedTask.status === 'completed') {
    cancelReminder(updatedTask._id);
  } else {
    scheduleReminder(updatedTask);
  }

  if (previousStatus !== 'completed' && updatedTask.status === 'completed') {
    await sendTaskCompletedWebhook(updatedTask);
  }

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: updatedTask
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (task.userId !== req.user.id) {
    throw new AppError('Forbidden: Access to this task is denied', 403);
  }

  await task.deleteOne();
  cancelReminder(task._id);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully'
  });
});

module.exports = {
  createTask,
  getTasks,
  filterTasks,
  getTaskById,
  updateTask,
  deleteTask
};
