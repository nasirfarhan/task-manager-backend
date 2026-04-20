const express = require('express');
const {
  createTask,
  getTasks,
  filterTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const {
  createTaskValidation,
  updateTaskValidation,
  filterTasksValidation
} = require('../validators/taskValidation');

const router = express.Router();

router.use(protect);

router.post('/', createTaskValidation, validateRequest, createTask);
router.get('/', getTasks);
router.get('/filter', filterTasksValidation, validateRequest, filterTasks);
router.get('/:id', getTaskById);
router.patch('/:id', updateTaskValidation, validateRequest, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
