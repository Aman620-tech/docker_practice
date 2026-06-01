const authService = require('./auth.service');
const { sendSuccess } = require('../../utils/response');

const register = async (req, res, next) => {
    try {
        const result = await authService.register(req.body);
        return sendSuccess(res, result, 'Registration successful', 201);
    } catch (err) {
        next(err);
    }
};

const login = async (req, res, next) => {
    try {
        const result = await authService.login(req.body);
        return sendSuccess(res, result, 'Login successful');
    } catch (err) {
        next(err);
    }
};

const getMe = async (req, res) => {
    // req.user already attached by authMiddleware
    return sendSuccess(res, req.user, 'User fetched');
};

module.exports = { register, login, getMe };