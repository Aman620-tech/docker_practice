const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const User = sequelize.define(
    'User',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            validate: {
                notEmpty: { msg: 'Name cannot be empty' },
                len: { args: [2, 100], msg: 'Name must be 2-100 characters' },
            },
        },
        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: { msg: 'Email already registered' },
            validate: {
                isEmail: { msg: 'Must be a valid email address' },
            },
        },
        password_hash: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
    },
    {
        tableName: 'users',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        // Never return password_hash in queries by default
        defaultScope: {
            attributes: { exclude: ['password_hash'] },
        },
        scopes: {
            withPassword: {
                attributes: { include: ['password_hash'] },
            },
        },
    }
);

module.exports = User;