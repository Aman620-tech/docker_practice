const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.POSTGRES_DB,
    process.env.POSTGRES_USER,
    process.env.POSTGRES_PASSWORD,
    {
        host: process.env.POSTGRES_HOST,
        port: parseInt(process.env.POSTGRES_PORT, 10),
        dialect: 'postgres',
        logging: process.env.NODE_ENV === 'development'
            ? (msg) => logger.debug(msg)
            : false,
        pool: {
            max: 10,       // max connections in pool
            min: 2,        // min connections kept alive
            acquire: 30000, // ms to wait before throwing error
            idle: 10000    // ms before releasing idle connection
        },
        dialectOptions: {
            connectTimeout: 60000,
        },
    }
);

// Lazy import to avoid circular dep
const logger = require('../utils/logger');

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        logger.info('PostgreSQL connected successfully');
    } catch (error) {
        logger.error('Database connection failed:', error.message);
        process.exit(1); // Kill process — let Docker restart it
    }
};

module.exports = { sequelize, connectDB };