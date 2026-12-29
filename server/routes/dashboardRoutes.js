const express = require('express');
const {
  getStats,
  getSalesAnalytics,
  getRecentOrders,
} = require('../controllers/dashboardController');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protectAdmin);
router.get('/stats', getStats);
router.get('/sales', getSalesAnalytics);
router.get('/recent-orders', getRecentOrders);

module.exports = router;
