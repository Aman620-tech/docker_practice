const service = require('./analytics.service');
const { sendSuccess } = require('../../utils/response');

const getSummary = async (req, res, next) => {
    try {
        const data = await service.getMonthlySummary(req.user.id);
        sendSuccess(res, data);
    } catch (err) { next(err); }
};

const getByCategory = async (req, res, next) => {
    try {
        const now = new Date();
        const year = parseInt(req.query.year) || now.getFullYear();
        const month = parseInt(req.query.month) || now.getMonth() + 1;
        const data = await service.getByCategory(req.user.id, year, month);
        sendSuccess(res, data);
    } catch (err) { next(err); }
};

const getMonthlyTrend = async (req, res, next) => {
    try {
        const data = await service.getMonthlyTrend(req.user.id);
        sendSuccess(res, data);
    } catch (err) { next(err); }
};

const getRecent = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 5;
        const data = await service.getRecentTransactions(req.user.id, limit);
        sendSuccess(res, data);
    } catch (err) { next(err); }
};

module.exports = { getSummary, getByCategory, getMonthlyTrend, getRecent };