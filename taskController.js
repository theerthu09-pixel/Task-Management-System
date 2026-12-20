const Task = require('../models/taskModel');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const { buildTaskQuery } = require('../utils/queryBuilder');

// Only these fields can be set by the client (ignores anything else, e.g. _id or createdAt)
const ALLOWED_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

const pickAllowedFields = (body) => {
  const data = {};
  const source = body && typeof body === 'object' ? body : {};
  ALLOWED_FIELDS.forEach((field) => {
    if (source[field] !== undefined) data[field] = source[field];
  });
  return data;
};

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = asyncHandler(async (req, res) => {
  const taskData = pickAllowedFields(req.body);

  // Mongoose validates: title required, status/priority allowed values, lengths...
  const task = await Task.create(taskData);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task,
  });
});

// @desc    Get all tasks (supports ?status= ?priority= ?search= ?sort=)
// @route   GET /api/tasks
const getTasks = asyncHandler(async (req, res) => {
  const { filter, sort } = buildTaskQuery(req.query);

  const tasks = await Task.find(filter).sort(sort);

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new ApiError(404, `Task not found with ID ${req.params.id}`);
  }

  res.status(200).json({ success: true, data: task });
});

// @desc    Update an existing task (partial update)
// @route   PATCH /api/tasks/:id
const updateTask = asyncHandler(async (req, res) => {
  const updates = pickAllowedFields(req.body);

  if (Object.keys(updates).length === 0) {
    throw new ApiError(
      400,
      `Provide at least one field to update: ${ALLOWED_FIELDS.join(', ')}`
    );
  }

  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,            // return the updated document
    runValidators: true,  // apply schema validation to the update too
  });

  if (!task) {
    throw new ApiError(404, `Task not found with ID ${req.params.id}`);
  }

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: task,
  });
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    throw new ApiError(404, `Task not found with ID ${req.params.id}`);
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: task,
  });
});

// @desc    Task summary: total, pending, in progress, completed
// @route   GET /api/tasks/stats
const getTaskStats = asyncHandler(async (req, res) => {
  const [total, pending, inProgress, completed] = await Promise.all([
    Task.countDocuments({}),
    Task.countDocuments({ status: 'Pending' }),
    Task.countDocuments({ status: 'In Progress' }),
    Task.countDocuments({ status: 'Completed' }),
  ]);

  res.status(200).json({
    success: true,
    data: { total, pending, inProgress, completed },
  });
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
};
