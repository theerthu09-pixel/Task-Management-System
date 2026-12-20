const express = require('express');
const mongoose = require('mongoose');
const taskRoutes = require('./routes/taskRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  return res.status(databaseConnected ? 200 : 503).json({
    message: databaseConnected ? 'Task Management API is running.' : 'Database unavailable.',
    database: databaseConnected ? 'connected' : 'disconnected',
  });
});

app.use('/api/tasks', taskRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
