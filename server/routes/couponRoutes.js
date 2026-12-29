const express = require('express');
const {
  getCoupons,
  validateCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} = require('../controllers/couponController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/validate', validateCoupon);

router.get('/', protectAdmin, getCoupons);
router.post('/', protectAdmin, createCoupon);
router.put('/:id', protectAdmin, validateObjectId('id'), updateCoupon);
router.delete('/:id', protectAdmin, validateObjectId('id'), deleteCoupon);

module.exports = router;
