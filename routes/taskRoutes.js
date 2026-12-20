const express = require('express');
const taskController = require('../controllers/taskController');
const validateTaskBody = require('../middleware/validateTask');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/stats', asyncHandler(taskController.getTaskStats));
router.post('/', validateTaskBody(), asyncHandler(taskController.createTask));
router.get('/', asyncHandler(taskController.getTasks));
router.get('/:id', asyncHandler(taskController.getTaskById));
router.patch(
  '/:id',
  validateTaskBody({ partial: true }),
  asyncHandler(taskController.updateTask)
);
router.delete('/:id', asyncHandler(taskController.deleteTask));

module.exports = router;
