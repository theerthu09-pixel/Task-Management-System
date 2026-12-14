const mongoose = require('mongoose');
const { STATUS_VALUES, PRIORITY_VALUES } = require('../utils/constants');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot be longer than 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot be longer than 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: `Status must be one of: ${STATUS_VALUES.join(', ')}`,
      },
      default: 'Pending',
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITY_VALUES,
        message: `Priority must be one of: ${PRIORITY_VALUES.join(', ')}`,
      },
      default: 'Medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    // Mongoose automatically adds and maintains createdAt and updatedAt
    timestamps: true,
  }
);

// Speeds up filtering and sorting
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ createdAt: -1 });
taskSchema.index({ dueDate: 1 });

module.exports = mongoose.model('Task', taskSchema);
