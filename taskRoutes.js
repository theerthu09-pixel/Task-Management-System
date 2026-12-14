const express = require('express');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
} = require('../controllers/taskController');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

// Checks every ":id" in the URL is a valid MongoDB ObjectId
router.param('id', validateObjectId);

// IMPORTANT: "/stats" must be declared BEFORE "/:id",
// otherwise Express would treat the word "stats" as an ID.
router.get('/stats', getTaskStats);

router.route('/').get(getTasks).post(createTask);

router.route('/:id').get(getTaskById).patch(updateTask).delete(deleteTask);

module.exports = router;
