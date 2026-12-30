const mongoose = require('mongoose');

let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in environment variables');
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(process.env.MONGO_URI)
      .then((conn) => {
        console.log('MongoDB connected');
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        console.error('MongoDB connection error:', error);
        throw error;
      });
  }

  return cachedPromise;
};

module.exports = connectDB;