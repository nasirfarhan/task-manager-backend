const express = require('express');
const { createTag, getTags, getTagById, updateTag, deleteTag } = require('../controllers/tagController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { createTagValidation, updateTagValidation } = require('../validators/tagValidation');

const router = express.Router();

router.use(protect);

router.post('/', createTagValidation, validateRequest, createTag);
router.get('/', getTags);
router.get('/:id', getTagById);
router.patch('/:id', updateTagValidation, validateRequest, updateTag);
router.delete('/:id', deleteTag);

module.exports = router;
