const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const snippetRoutes = require('./routes/snippetRoutes');
const userRoutes = require('./routes/userRoutes');

dotenv.config();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const normalizeOrigin = (value) => {
  if (typeof value !== 'string') return '';
  let result = value.trim();
  while (result.startsWith('"') || result.startsWith("'")) {
    result = result.slice(1);
  }
  while (result.endsWith('"') || result.endsWith("'")) {
    result = result.slice(0, -1);
  }
  while (result.endsWith('/')) {
    result = result.slice(0, -1);
  }
  return result.trim();
};

const defaultAllowedOrigins = [
  'https://r2c-th.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const parseAllowedOrigins = (rawOrigins) => {
  if (!rawOrigins) return defaultAllowedOrigins;
  const parsed = rawOrigins.split(',').map(normalizeOrigin).filter(Boolean);
  return parsed.length > 0 ? parsed : defaultAllowedOrigins;
};

const allowedOrigins = parseAllowedOrigins(process.env.CORS_ORIGINS);

app.use(
  cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
          return callback(null, true);
        }
        console.warn(`[${new Date().toISOString()}] CORS blocked origin: ${origin}`);
        return callback(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-XSS-Protection', '0');
  next();
});

app.use(express.json({ limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts, please try again later.' },
});

// Ensure MongoDB connection is ready before handling API routes (serverless-safe)
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') {
    return next();
  }
  try {
    await connectDB();
    return next();
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Database unavailable:`, error.message);
    return res.status(503).json({ message: 'Database temporarily unavailable' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/snippets', snippetRoutes);
app.use('/api/user', userRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global JSON error handler (handles CORS, malformed JSON, and unexpected errors)
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  if (err?.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'Origin not allowed by CORS' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }
  console.error(`[${new Date().toISOString()}] Unhandled error:`, err);
  return res.status(err.status || 500).json({ message: err.status ? err.message : 'Internal server error' });
});

// Start HTTP server when run directly (e.g., local dev / Render), while still exporting app for Vercel
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Failed to start server:', error);
      process.exit(1);
    });
}

// Export for Vercel and tests
app.normalizeOrigin = normalizeOrigin;
app.parseAllowedOrigins = parseAllowedOrigins;
module.exports = app;