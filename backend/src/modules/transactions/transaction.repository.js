const { sequelize } = require('../../config/db');
const { Transaction, Category } = require('../../models/index');
const { Op } = require('sequelize');

const findAll = async ({ userId, type, categoryId, startDate, endDate, page, limit }) => {
    const where = { user_id: userId };

    if (type) where.type = type;
    if (categoryId) where.category_id = categoryId;

    if (startDate || endDate) {
        where.transaction_date = {};
        if (startDate) where.transaction_date[Op.gte] = startDate;
        if (endDate) where.transaction_date[Op.lte] = endDate;
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await Transaction.findAndCountAll({
        where,
        include: [{
            model: Category,
            as: 'category',
            attributes: ['id', 'name', 'type', 'color'],
        }],
        order: [['transaction_date', 'DESC'], ['created_at', 'DESC']],
        limit,
        offset,
    });

    return {
        transactions: rows,
        pagination: {
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit),
        },
    };
};

const findById = async (id, userId) => {
    return Transaction.findOne({
        where: { id, user_id: userId },
        include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'type', 'color'] }],
    });
};

const create = async (data) => {
    const transaction = await Transaction.create(data);
    return findById(transaction.id, data.user_id);
};

const update = async (id, userId, data) => {
    const transaction = await Transaction.findOne({ where: { id, user_id: userId } });
    if (!transaction) return null;
    await transaction.update(data);
    return findById(id, userId);
};

const remove = async (id, userId) => {
    return Transaction.destroy({ where: { id, user_id: userId } });
};

// Dashboard summary — pure SQL aggregation
const getMonthlySummary = async (userId, year, month) => {
    const [rows] = await sequelize.query(
        `SELECT
       type,
       SUM(amount) AS total
     FROM transactions
     WHERE user_id = :userId
       AND EXTRACT(YEAR  FROM transaction_date) = :year
       AND EXTRACT(MONTH FROM transaction_date) = :month
     GROUP BY type`,
        {
            replacements: { userId, year, month },
            type: sequelize.QueryTypes.SELECT,
        }
    );
    return rows;
};

module.exports = { findAll, findById, create, update, remove, getMonthlySummary };