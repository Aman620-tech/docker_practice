const { Category } = require('../../models/index');
const { AppError } = require('../../middleware/errorHandler');
const { Op } = require('sequelize');

// Get all categories available to a user
// = global categories (user_id IS NULL) + their own custom ones
const getAll = async (userId) => {
    return Category.findAll({
        where: {
            [Op.or]: [{ user_id: null }, { user_id: userId }],
        },
        order: [
            ['type', 'ASC'],
            ['name', 'ASC'],
        ],
    });
};

const create = async (userId, { name, type, color }) => {
    return Category.create({ user_id: userId, name, type, color });
};

const remove = async (userId, categoryId) => {
    const category = await Category.findOne({
        where: { id: categoryId, user_id: userId },
    });

    if (!category) {
        throw new AppError('Category not found or not yours to delete', 404);
    }

    // FK RESTRICT will throw if transactions exist — caught by errorHandler
    await category.destroy();
};

module.exports = { getAll, create, remove };