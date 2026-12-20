require('dotenv').config();

const app = require('./app');
const connectToDatabase = require('./config/db');

const port = Number(process.env.PORT) || 3000;
let server;

async function startServer() {
  await connectToDatabase();

  server = app.listen(port, () => {
    console.log(`Task Management API listening on port ${port}.`);
  });
}

async function shutDown(signal) {
  console.log(`${signal} received. Shutting down gracefully.`);

  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }

  const mongoose = require('mongoose');
  await mongoose.disconnect();
}

process.once('SIGINT', () => {
  shutDown('SIGINT').catch((error) => {
    console.error('Error during shutdown:', error);
    process.exitCode = 1;
  });
});

process.once('SIGTERM', () => {
  shutDown('SIGTERM').catch((error) => {
    console.error('Error during shutdown:', error);
    process.exitCode = 1;
  });
});

startServer().catch((error) => {
  console.error('Unable to start the server:', error);
  process.exitCode = 1;
});
