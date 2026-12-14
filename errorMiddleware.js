/**
 * 404 handler - runs when no route matched the request.
 */
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Central error handler - every error in the app ends up here and
 * is converted into a clean JSON response with a proper status code.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let errors;

  // Mongoose validation error (required field, bad enum value, too long...)
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.kind === 'user defined' || e.kind === 'required' || e.kind === 'enum' || e.kind === 'maxlength'
        ? e.message
        : `Invalid value for "${e.path}"`,
    }));
    message = 'Validation failed';
  }

  // Mongoose cast error (bad ObjectId or a value of the wrong type, e.g. invalid date)
  else if (err.name === 'CastError') {
    statusCode = 400;
    message =
      err.path === '_id'
        ? `Invalid task ID: "${err.value}"`
        : `Invalid value for "${err.path}"`;
  }

  // Malformed JSON in the request body
  else if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    statusCode = 400;
    message = 'Invalid JSON in request body';
  }

  // Request body too large
  else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  }

  // Unexpected errors: hide internal details in production
  if (statusCode === 500) {
    console.error('Unexpected error:', err);
    if (process.env.NODE_ENV === 'production') {
      message = 'Internal Server Error';
    }
  }

  const body = { success: false, message };
  if (errors) body.errors = errors;
  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
};

module.exports = { notFound, errorHandler };
