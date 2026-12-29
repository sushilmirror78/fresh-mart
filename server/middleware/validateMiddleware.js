const mongoose = require('mongoose');
const { sendError } = require('../utils/responseHandler');
const { normalizePhone } = require('../utils/sanitize');

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return sendError(res, `Invalid ${paramName} format`, 400);
  }
  next();
};

const isValidIndianPhone = (phone) => {
  const cleaned = normalizePhone(phone);
  return /^[6-9]\d{9}$/.test(cleaned);
};

const isValidPinCode = (pin) => /^[1-9]\d{5}$/.test(String(pin || '').trim());

const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(String(email || '').trim());

const validateOrderPayload = (req, res, next) => {
  const { customerDetails, shippingAddress, items, paymentMethod } = req.body;
  const errors = [];

  if (!customerDetails || typeof customerDetails !== 'object') {
    errors.push('Customer details are required.');
  } else {
    if (!customerDetails.name || String(customerDetails.name).trim().length < 2) {
      errors.push('Please enter a valid full name.');
    }
    if (!isValidIndianPhone(customerDetails.phone)) {
      errors.push('Please enter a valid 10-digit Indian mobile number.');
    }
    if (customerDetails.alternatePhone && !isValidIndianPhone(customerDetails.alternatePhone)) {
      errors.push('Alternate mobile number must be a valid 10-digit Indian number.');
    }
    req.body.customerDetails.phone = normalizePhone(customerDetails.phone);
    if (customerDetails.alternatePhone) {
      req.body.customerDetails.alternatePhone = normalizePhone(customerDetails.alternatePhone);
    }
  }

  if (!shippingAddress || typeof shippingAddress !== 'object') {
    errors.push('Delivery address is required.');
  } else {
    if (!shippingAddress.houseNumber || !String(shippingAddress.houseNumber).trim()) {
      errors.push('House number is required.');
    }
    if (!shippingAddress.street || !String(shippingAddress.street).trim()) {
      errors.push('Street / Area is required.');
    }
    if (!shippingAddress.city || !String(shippingAddress.city).trim()) {
      errors.push('City is required.');
    }
    if (!shippingAddress.state || !String(shippingAddress.state).trim()) {
      errors.push('State is required.');
    }
    if (!isValidPinCode(shippingAddress.pinCode)) {
      errors.push('Please enter a valid 6-digit PIN code.');
    }
  }

  if (!Array.isArray(items) || items.length === 0) {
    errors.push('Your cart is empty. Please add at least one product.');
  } else {
    for (const item of items) {
      if (!item || !mongoose.Types.ObjectId.isValid(item.productId || item.product)) {
        errors.push('Invalid product reference in order items.');
        break;
      }
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
        errors.push('Item quantities must be whole numbers between 1 and 100.');
        break;
      }
    }
  }

  if (paymentMethod && !['Cash on Delivery', 'UPI'].includes(paymentMethod)) {
    errors.push('Invalid payment method selected.');
  }

  if (errors.length > 0) {
    return sendError(res, errors[0], 400, errors);
  }
  next();
};

module.exports = {
  validateObjectId,
  validateOrderPayload,
  isValidIndianPhone,
  isValidPinCode,
  isValidEmail,
};
