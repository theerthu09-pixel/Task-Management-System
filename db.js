const mongoose = require('mongoose');

/**
 * Connects the app to MongoDB (Atlas) using the connection string
 * stored in the MONGODB_URI environment variable.
 * Credentials are NEVER written in the code - they live in .env.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      'MONGODB_URI is not defined. Create a .env file (see .env.example) and add your MongoDB connection string.'
    );
  }

  const connection = await mongoose.connect(uri, {
    // Fail fast (10s) with a clear error if Atlas cannot be reached
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${connection.connection.host}`);
  return connection;
};

module.exports = connectDB;
