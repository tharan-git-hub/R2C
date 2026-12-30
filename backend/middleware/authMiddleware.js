const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const isValidUserId = (id) =>
  typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);

const authMiddleware = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader) {
    return res.status(401).json({ message: 'No token provided' });
  }

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Invalid token format. Use Bearer <token>' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  if (!process.env.JWT_SECRET) {
    console.error(`[${new Date().toISOString()}] JWT_SECRET is not set in environment variables`);
    return res.status(500).json({ message: 'Server configuration error: JWT_SECRET not set' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!isValidUserId(decoded?.id)) {
      return res.status(401).json({ message: 'Invalid token: No user ID found in token payload' });
    }
    req.user = { ...decoded, id: String(decoded.id) };
    next();
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Token verification failed:`, error.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const optionalAuth = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader?.startsWith('Bearer ') || !process.env.JWT_SECRET) {
    return next();
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (isValidUserId(decoded?.id)) {
      req.user = { ...decoded, id: String(decoded.id) };
    }
  } catch {
    // Treat invalid/expired optional tokens as unauthenticated
  }
  next();
};

authMiddleware.optionalAuth = optionalAuth;

module.exports = authMiddleware;