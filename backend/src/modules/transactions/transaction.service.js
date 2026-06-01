const repo = require('./transaction.repository');
const { Category } = require('../../models/index');
const { AppError } = require('../../middleware/errorHandler');
const { Op } = require('sequelize');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const getAll = async (userId, query) => {
    const page = Math.max(1, parseInt(query.page) || DEFAULT_PAGE);
    const limit = Math.min(MAX_LIMIT, parseInt(query.limit) || DEFAULT_LIMIT);

    return repo.findAll({
        userId,
        type: query.type || null,
        categoryId: query.categoryId || null,
        startDate: query.startDate || null,
        endDate: query.endDate || null,
        page,
        limit,
    });
};

const getById = async (userId, id) => {
    const transaction = await repo.findById(id, userId);
    if (!transaction) throw new AppError('Transaction not found', 404);
    return transaction;
};

const create = async (userId, body) => {
    // Verify category belongs to user or is global
    const category = await Category.findOne({
        where: {
            id: body.category_id,
            [Op.or]: [{ user_id: null }, { user_id: userId }],
        },
    });
    if (!category) throw new AppError('Invalid category', 400);

    return repo.create({ ...body, user_id: userId });
};

const update = async (userId, id, body) => {
    // If changing category, validate it
    if (body.category_id) {
        const category = await Category.findOne({
            where: {
                id: body.category_id,
                [Op.or]: [{ user_id: null }, { user_id: userId }],
            },
        });
        if (!category) throw new AppError('Invalid category', 400);
    }

    const updated = await repo.update(id, userId, body);
    if (!updated) throw new AppError('Transaction not found', 404);
    return updated;
};

const remove = async (userId, id) => {
    const deleted = await repo.remove(id, userId);
    if (!deleted) throw new AppError('Transaction not found', 404);
};

const getMonthlySummary = async (userId, year, month) => {
    const rows = await repo.getMonthlySummary(userId, year, month);

    // Normalize into { income, expense } shape
    const summary = { income: 0, expense: 0 };
    rows.forEach((r) => {
        summary[r.type] = parseFloat(r.total);
    });
    summary.balance = summary.income - summary.expense;
    return summary;
};

module.exports = { getAll, getById, create, update, remove, getMonthlySummary };