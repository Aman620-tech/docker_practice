const User = require('../modules/auth/user.model');
const Category = require('../modules/categories/category.model');
const Transaction = require('../modules/transactions/transaction.model');

// ── User Associations ──────────────────────────────────────────
User.hasMany(Transaction, {
    foreignKey: 'user_id',
    as: 'transactions',
    onDelete: 'CASCADE',
});

User.hasMany(Category, {
    foreignKey: 'user_id',
    as: 'categories',
    onDelete: 'CASCADE',
});

// ── Category Associations ──────────────────────────────────────
Category.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'owner',
});

Category.hasMany(Transaction, {
    foreignKey: 'category_id',
    as: 'transactions',
    onDelete: 'RESTRICT', // Can't delete category that has transactions
});

// ── Transaction Associations ───────────────────────────────────
Transaction.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

Transaction.belongsTo(Category, {
    foreignKey: 'category_id',
    as: 'category',
});

module.exports = { User, Category, Transaction };