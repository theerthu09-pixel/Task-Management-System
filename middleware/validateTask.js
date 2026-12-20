const allowedFields = new Set([
  'title',
  'description',
  'status',
  'priority',
  'dueDate',
]);

const validStatuses = new Set(['Pending', 'In Progress', 'Completed']);
const validPriorities = new Set(['Low', 'Medium', 'High']);

function validateTaskBody({ partial = false } = {}) {
  return (req, res, next) => {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        message: 'Request body must be a JSON object.',
      });
    }

    const fields = Object.keys(body);
    const unknownFields = fields.filter((field) => !allowedFields.has(field));

    if (unknownFields.length > 0) {
      return res.status(400).json({
        message: `Unsupported field(s): ${unknownFields.join(', ')}.`,
      });
    }

    if (fields.length === 0) {
      return res.status(400).json({
        message: 'Provide at least one task field.',
      });
    }

    if (!partial && !Object.prototype.hasOwnProperty.call(body, 'title')) {
      return res.status(400).json({ message: 'Task title is required.' });
    }

    if (
      Object.prototype.hasOwnProperty.call(body, 'title') &&
      (typeof body.title !== 'string' || body.title.trim().length === 0)
    ) {
      return res.status(400).json({
        message: 'Task title must be a non-empty string.',
      });
    }

    if (
      Object.prototype.hasOwnProperty.call(body, 'description') &&
      typeof body.description !== 'string'
    ) {
      return res.status(400).json({
        message: 'Task description must be a string.',
      });
    }

    if (
      Object.prototype.hasOwnProperty.call(body, 'status') &&
      !validStatuses.has(body.status)
    ) {
      return res.status(400).json({
        message: 'Status must be Pending, In Progress, or Completed.',
      });
    }

    if (
      Object.prototype.hasOwnProperty.call(body, 'priority') &&
      !validPriorities.has(body.priority)
    ) {
      return res.status(400).json({
        message: 'Priority must be Low, Medium, or High.',
      });
    }

    if (
      Object.prototype.hasOwnProperty.call(body, 'dueDate') &&
      body.dueDate !== null &&
      (typeof body.dueDate !== 'string' ||
        body.dueDate.trim().length === 0 ||
        Number.isNaN(Date.parse(body.dueDate)))
    ) {
      return res.status(400).json({
        message: 'Due date must be a valid date string or null.',
      });
    }

    return next();
  };
}

module.exports = validateTaskBody;
