const Coupon = require('../models/Coupon');
const { evaluateCoupon } = require('../services/orderService');
const { sendSuccess, sendError } = require('../utils/responseHandler');

// GET /api/coupons (Admin only)
const getCoupons = async (_req, res, next) => {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
    return sendSuccess(res, coupons, 'Coupons fetched successfully.');
  } catch (err) {
    next(err);
  }
};

// POST /api/coupons/validate (Public)
const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return sendError(res, 'Please enter a coupon code.', 400);
    }
    const subtotalNum = Number(subtotal);
    if (Number.isNaN(subtotalNum) || subtotalNum <= 0) {
      return sendError(res, 'Cart subtotal must be greater than zero.', 400);
    }

    const { coupon, discount } = await evaluateCoupon(code, subtotalNum);
    return sendSuccess(
      res,
      {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount,
        minOrderAmount: coupon.minOrderAmount,
        maxDiscount: coupon.maxDiscount,
      },
      `Coupon "${coupon.code}" applied! You save ₹${discount.toLocaleString('en-IN')}.`
    );
  } catch (err) {
    next(err);
  }
};

// POST /api/coupons (Admin only)
const createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      description = '',
      discountType,
      discountValue,
      minOrderAmount = 0,
      maxDiscount = null,
      expiryDate,
      usageLimit = null,
      isActive = true,
    } = req.body;

    if (!code || !String(code).trim()) {
      return sendError(res, 'Coupon code is required.', 400);
    }
    if (!['percentage', 'fixed'].includes(discountType)) {
      return sendError(res, 'Discount type must be percentage or fixed.', 400);
    }
    if (!expiryDate || Number.isNaN(Date.parse(expiryDate))) {
      return sendError(res, 'A valid expiry date is required.', 400);
    }

    const coupon = await Coupon.create({
      code: String(code).trim().toUpperCase(),
      description: String(description).trim(),
      discountType,
      discountValue: Number(discountValue),
      minOrderAmount: Math.max(0, Number(minOrderAmount) || 0),
      maxDiscount: maxDiscount === '' || maxDiscount === null ? null : Number(maxDiscount),
      expiryDate: new Date(expiryDate),
      usageLimit: usageLimit === '' || usageLimit === null ? null : Number(usageLimit),
      isActive: isActive === true || isActive === 'true',
    });

    return sendSuccess(res, coupon, 'Coupon created successfully.', 201);
  } catch (err) {
    next(err);
  }
};

// PUT /api/coupons/:id (Admin only)
const updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return sendError(res, 'Coupon not found.', 404);
    }

    const fields = [
      'code',
      'description',
      'discountType',
      'discountValue',
      'minOrderAmount',
      'maxDiscount',
      'expiryDate',
      'usageLimit',
      'isActive',
    ];

    for (const field of fields) {
      if (req.body[field] === undefined) continue;
      if (field === 'code') {
        coupon.code = String(req.body.code).trim().toUpperCase();
      } else if (field === 'maxDiscount' || field === 'usageLimit') {
        coupon[field] =
          req.body[field] === '' || req.body[field] === null ? null : Number(req.body[field]);
      } else if (field === 'expiryDate') {
        coupon.expiryDate = new Date(req.body.expiryDate);
      } else if (field === 'isActive') {
        coupon.isActive = req.body.isActive === true || req.body.isActive === 'true';
      } else {
        coupon[field] = req.body[field];
      }
    }

    await coupon.save();
    return sendSuccess(res, coupon, 'Coupon updated successfully.');
  } catch (err) {
    next(err);
  }
};

// DELETE /api/coupons/:id (Admin only)
const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return sendError(res, 'Coupon not found.', 404);
    }
    await coupon.deleteOne();
    return sendSuccess(res, null, 'Coupon deleted successfully.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCoupons,
  validateCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};
