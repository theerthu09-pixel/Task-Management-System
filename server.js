require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// ---------- Middleware ----------
app.use(express.json({ limit: '1mb' }));          // read JSON request bodies
app.use(express.urlencoded({ extended: true }));  // read form bodies

// Simple request logger: "GET /api/tasks 200 12ms"
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

// ---------- Routes ----------
app.get('/', (req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.status(200).json({
    success: true,
    message: 'Welcome to the Task Management System API',
    version: '1.0.0',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    endpoints: {
      createTask: 'POST /api/tasks',
      getAllTasks: 'GET /api/tasks',
      getTask: 'GET /api/tasks/:id',
      updateTask: 'PATCH /api/tasks/:id',
      deleteTask: 'DELETE /api/tasks/:id',
      stats: 'GET /api/tasks/stats',
      filterByStatus: 'GET /api/tasks?status=Pending',
      filterByPriority: 'GET /api/tasks?priority=High',
      search: 'GET /api/tasks?search=assignment',
      sort: 'GET /api/tasks?sort=latest',
    },
  });
});

app.use('/api/tasks', taskRoutes);

// ---------- Error handling (must be LAST) ----------
app.use(notFound);
app.use(errorHandler);

// ---------- Start server ----------
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;
    const server = app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    // Graceful shutdown (Render/Railway send SIGTERM when redeploying)
    process.on('SIGTERM', () => {
      console.log('SIGTERM received. Shutting down...');
      server.close(() => mongoose.connection.close(false).then(() => process.exit(0)));
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

// Log unexpected promise errors instead of letting them take the server down
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason);
});

if (require.main === module) {
  startServer();
}

module.exports = app;
