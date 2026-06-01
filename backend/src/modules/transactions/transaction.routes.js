const { Router } = require('express');
const { body, query } = require('express-validator');
const controller = require('./transaction.controller');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');

const router = Router();
router.use(authMiddleware);

const transactionRules = [
    body('amount')
        .notEmpty().withMessage('Amount is required')
        .isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
    body('type')
        .notEmpty().withMessage('Type is required')
        .isIn(['income', 'expense']).withMessage('Type must be income or expense'),
    body('category_id')
        .notEmpty().withMessage('Category is required')
        .isInt({ gt: 0 }).withMessage('Invalid category'),
    body('transaction_date')
        .notEmpty().withMessage('Date is required')
        .isDate().withMessage('Must be a valid date (YYYY-MM-DD)'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 }).withMessage('Description too long'),
];

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', transactionRules, validate, controller.create);
router.put('/:id', transactionRules, validate, controller.update);
router.delete('/:id', controller.remove);

module.exports = router;