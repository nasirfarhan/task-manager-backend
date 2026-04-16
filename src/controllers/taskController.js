const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const Task = require('../models/taskModel');

const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    userId: req.user.id,
    title: req.body.title,
    description: req.body.description || '',
    dueDate: req.body.dueDate,
    status: req.body.status || 'pending'
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task
  });
});

const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ userId: req.user.id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: tasks
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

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
  const updatableFields = ['title', 'description', 'dueDate', 'status'];

  updatableFields.forEach((field) => {
    if (field in req.body) {
      updates[field] = req.body[field];
    }
  });

  const updatedTask = await Task.findByIdAndUpdate(task._id, updates, {
    new: true,
    runValidators: true
  });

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

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully'
  });
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};
