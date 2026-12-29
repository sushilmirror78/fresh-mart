const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  createOrder,
  trackOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { validateObjectId, validateOrderPayload } = require('../middleware/validateMiddleware');

const router = express.Router();

const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many order requests. Please wait a few minutes before trying again.',
  },
});

const trackLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many tracking requests. Please try again shortly.',
  },
});

router.post('/', orderLimiter, validateOrderPayload, createOrder);
router.post('/track', trackLimiter, trackOrder);

router.get('/', protectAdmin, getOrders);
router.get('/:id', protectAdmin, validateObjectId('id'), getOrderById);
router.patch('/:id/status', protectAdmin, validateObjectId('id'), updateOrderStatus);

module.exports = router;
