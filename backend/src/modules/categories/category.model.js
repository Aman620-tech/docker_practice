const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Category = sequelize.define(
    'Category',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: true, // NULL = global seeded category
            references: {
                model: 'users',
                key: 'id',
            },
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            validate: {
                notEmpty: { msg: 'Category name cannot be empty' },
                len: { args: [2, 100], msg: 'Name must be 2-100 characters' },
            },
        },
        type: {
            type: DataTypes.ENUM('income', 'expense'),
            allowNull: false,
        },
        color: {
            type: DataTypes.STRING(7),
            allowNull: false,
            defaultValue: '#6366f1',
            validate: {
                is: {
                    args: /^#[0-9A-Fa-f]{6}$/,
                    msg: 'Color must be a valid hex code',
                },
            },
        },
    },
    {
        tableName: 'categories',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false, // no updated_at column in schema
    }
);

module.exports = Category;