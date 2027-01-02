const mongoose = require('mongoose');

const globalCache = globalThis.__r2cMongooseCache || { conn: null, promise: null };
globalThis.__r2cMongooseCache = globalCache;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1 && globalCache.conn) {
    return globalCache.conn;
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in environment variables');
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
        bufferCommands: false,
      })
      .then((conn) => {
        console.log('MongoDB connected');
        globalCache.conn = conn;
        return conn;
      })
      .catch((error) => {
        globalCache.promise = null;
        globalCache.conn = null;
        console.error('MongoDB connection error:', error.message);
        throw error;
      });
  }

  return globalCache.promise;
};

module.exports = connectDB;