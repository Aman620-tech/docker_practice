const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Transaction = sequelize.define(
    'Transaction',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id',
            },
        },
        category_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'categories',
                key: 'id',
            },
        },
        type: {
            type: DataTypes.ENUM('income', 'expense'),
            allowNull: false,
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: { args: [0.01], msg: 'Amount must be greater than 0' },
                isDecimal: { msg: 'Amount must be a valid number' },
            },
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        transaction_date: {
            type: DataTypes.DATEONLY, // DATE not DATETIME — no timezone issues
            allowNull: false,
            validate: {
                isDate: { msg: 'Must be a valid date' },
            },
        },
    },
    {
        tableName: 'transactions',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
    }
);

module.exports = Transaction;