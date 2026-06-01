const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../../models/index');
const { AppError } = require('../../middleware/errorHandler');

const SALT_ROUNDS = 10;

const register = async ({ name, email, password }) => {
    // Check duplicate email
    const existing = await User.findOne({ where: { email } });
    if (existing) {
        throw new AppError('Email already registered', 409);
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({ name, email, password_hash });

    const token = signToken(user);

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
        },
    };
};

const login = async ({ email, password }) => {
    // Must use withPassword scope to get hash
    const user = await User.scope('withPassword').findOne({ where: { email } });

    if (!user) {
        throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
        throw new AppError('Invalid email or password', 401);
    }

    const token = signToken(user);

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
        },
    };
};

const signToken = (user) => {
    return jwt.sign(
        { id: user.id, email: user.email, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

module.exports = { register, login };