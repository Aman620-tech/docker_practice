const { Router } = require('express');
const { body } = require('express-validator');
const controller = require('./category.controller');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');

const router = Router();

router.use(authMiddleware); // All category routes protected

const createRules = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('type')
        .notEmpty().withMessage('Type is required')
        .isIn(['income', 'expense']).withMessage('Type must be income or expense'),
    body('color')
        .optional()
        .matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Must be a valid hex color'),
];

router.get('/', controller.getAll);
router.post('/', createRules, validate, controller.create);
router.delete('/:id', controller.remove);

module.exports = router;