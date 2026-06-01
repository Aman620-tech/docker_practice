const service = require('./transaction.service');
const { sendSuccess } = require('../../utils/response');

const getAll = async (req, res, next) => {
    try {
        const data = await service.getAll(req.user.id, req.query);
        sendSuccess(res, data);
    } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
    try {
        const data = await service.getById(req.user.id, req.params.id);
        sendSuccess(res, data);
    } catch (err) { next(err); }
};

const create = async (req, res, next) => {
    try {
        const data = await service.create(req.user.id, req.body);
        sendSuccess(res, data, 'Transaction created', 201);
    } catch (err) { next(err); }
};

const update = async (req, res, next) => {
    try {
        const data = await service.update(req.user.id, req.params.id, req.body);
        sendSuccess(res, data, 'Transaction updated');
    } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
    try {
        await service.remove(req.user.id, req.params.id);
        sendSuccess(res, null, 'Transaction deleted');
    } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };