const { Router } = require('express');
const controller = require('./analytics.controller');
const authMiddleware = require('../../middleware/auth');

const router = Router();
router.use(authMiddleware);

router.get('/summary', controller.getSummary);
router.get('/by-category', controller.getByCategory);
router.get('/trend', controller.getMonthlyTrend);
router.get('/recent', controller.getRecent);

module.exports = router;