require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const { validateEnv } = require('./config/env');
const { connectDB } = require('./config/db');
const { errorHandler } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// Validate env vars before anything else
validateEnv();

// Load all models + associations
require('./models/index');

const app = express();

// ── Security Middleware ────────────────────────────────────────
app.use(helmet());

app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? false                   // Nginx handles it — no cross-origin needed
        : 'http://localhost:3000',
    credentials: true,
}));

// ── Rate Limiting ──────────────────────────────────────────────
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,                  // 100 requests per window per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests, please try again later',
    },
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10, // Stricter for auth endpoints
    message: {
        success: false,
        message: 'Too many login attempts, please try again later',
    },
});

app.use('/api/', limiter);
app.use('/api/auth/', authLimiter);

// ── Body Parsing ───────────────────────────────────────────────
app.use(express.json({ limit: '10kb' })); // Prevent large payload attacks
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── Health Check ───────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is running' });
});

// ── Routes (added in Phase 3+) ─────────────────────────────────
app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/categories', require('./modules/categories/category.routes'));
app.use('/api/transactions', require('./modules/transactions/transaction.routes'));
app.use('/api/analytics', require('./modules/analytics/analytics.routes'));

// ── 404 Handler ────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Global Error Handler ───────────────────────────────────────
app.use(errorHandler);

// ── Start Server ───────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const start = async () => {
    await connectDB();
    app.listen(PORT, () => {
        logger.info(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
    });
};

start();

module.exports = app;