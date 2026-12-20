function notFoundHandler(req, res) {
  return res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  console.error(err);

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message });
  }

  if (err.type === 'entity.parse.failed' || err.status === 400) {
    return res.status(400).json({ message: 'Request contains invalid JSON.' });
  }

  return res.status(500).json({ message: 'Internal server error.' });
}

module.exports = {
  notFound: notFoundHandler,
  notFoundHandler,
  errorHandler,
};
