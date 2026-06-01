const { UniqueConstraintError, ValidationError, ForeignKeyConstraintError } = require('sequelize');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
    logger.error(`${req.method} ${req.path} — ${err.message}`, {
        stack: err.stack,
        body: req.body,
    });

    // Sequelize unique constraint (e.g. duplicate email)
    if (err instanceof UniqueConstraintError) {
        return res.status(409).json({
            success: false,
            message: err.errors[0]?.message || 'Duplicate entry',
        });
    }

    // Sequelize model validation failed
    if (err instanceof ValidationError) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: err.errors.map((e) => ({
                field: e.path,
                message: e.message,
            })),
        });
    }

    // FK violation — e.g. deleting category with transactions
    if (err instanceof ForeignKeyConstraintError) {
        return res.status(400).json({
            success: false,
            message: 'Cannot delete — related records exist',
        });
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Token expired' });
    }

    // Custom app errors
    if (err.statusCode) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    }

    // Unhandled — 500
    return res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message,
    });
};

// Custom error class
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = { errorHandler, AppError };