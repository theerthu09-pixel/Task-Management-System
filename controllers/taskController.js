const mongoose = require('mongoose');
const Task = require('../models/taskModel');

const statuses = ['Pending', 'In Progress', 'Completed'];
const priorities = ['Low', 'Medium', 'High'];
const sortOptions = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDateAsc: { dueDate: 1, createdAt: -1 },
  dueDateDesc: { dueDate: -1, createdAt: -1 },
};

function isValidObjectId(id) {
  return mongoose.isObjectIdOrHexString(id);
}

async function createTask(req, res) {
  const task = await Task.create(req.body);

  return res.status(201).json({
    message: 'Task created successfully.',
    data: task,
  });
}

async function getTasks(req, res) {
  const { status, priority, search, sort = 'latest' } = req.query;
  const rawPage = req.query.page;
  const rawLimit = req.query.limit;
  const page = rawPage === undefined ? 1 : Number(rawPage);
  const limit = rawLimit === undefined ? 20 : Number(rawLimit);

  if (status !== undefined && !statuses.includes(status)) {
    return res.status(400).json({
      message: 'Status must be Pending, In Progress, or Completed.',
    });
  }

  if (priority !== undefined && !priorities.includes(priority)) {
    return res.status(400).json({
      message: 'Priority must be Low, Medium, or High.',
    });
  }

  if (
    search !== undefined &&
    (typeof search !== 'string' || search.trim().length === 0)
  ) {
    return res.status(400).json({ message: 'Search query cannot be empty.' });
  }

  if (
    typeof sort !== 'string' ||
    !Object.prototype.hasOwnProperty.call(sortOptions, sort)
  ) {
    return res.status(400).json({
      message: 'Sort must be latest, oldest, dueDateAsc, or dueDateDesc.',
    });
  }

  if (
    (rawPage !== undefined && typeof rawPage !== 'string') ||
    !Number.isInteger(page) ||
    page < 1
  ) {
    return res.status(400).json({ message: 'Page must be a positive integer.' });
  }

  if (
    (rawLimit !== undefined && typeof rawLimit !== 'string') ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    return res.status(400).json({
      message: 'Limit must be an integer between 1 and 100.',
    });
  }

  const filter = {};
  if (status !== undefined) filter.status = status;
  if (priority !== undefined) filter.priority = priority;
  if (search !== undefined) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: escapedSearch, $options: 'i' };
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort(sortOptions[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  return res.status(200).json({
    message: 'Tasks retrieved successfully.',
    data: tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

async function getTaskById(req, res) {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Task ID is invalid.' });
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found.' });
  }

  return res.status(200).json({
    message: 'Task retrieved successfully.',
    data: task,
  });
}

async function updateTask(req, res) {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Task ID is invalid.' });
  }

  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!task) {
    return res.status(404).json({ message: 'Task not found.' });
  }

  return res.status(200).json({
    message: 'Task updated successfully.',
    data: task,
  });
}

async function deleteTask(req, res) {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Task ID is invalid.' });
  }

  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found.' });
  }

  return res.status(200).json({
    message: 'Task deleted successfully.',
    data: task,
  });
}

async function getTaskStats(req, res) {
  const [summary = { total: 0, pending: 0, inProgress: 0, completed: 0 }] =
    await Task.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
          },
          inProgress: {
            $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
          },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
        },
      },
      { $project: { _id: 0, total: 1, pending: 1, inProgress: 1, completed: 1 } },
    ]);

  return res.status(200).json({
    message: 'Task summary retrieved successfully.',
    data: summary,
  });
}

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTaskStats,
};
