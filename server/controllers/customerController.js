const Customer = require('../models/Customer');
const Order = require('../models/Order');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const { escapeRegex } = require('../utils/sanitize');

// GET /api/customers (Admin only)
const getCustomers = async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const filter = {};

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ name: regex }, { phone: regex }, { 'address.city': regex }];
    }

    const [total, customers] = await Promise.all([
      Customer.countDocuments(filter),
      Customer.find(filter)
        .sort({ totalPurchase: -1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return sendSuccess(res, customers, 'Customers fetched successfully.', 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/customers/:id (Admin only)
const getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).lean();
    if (!customer) {
      return sendError(res, 'Customer not found.', 404);
    }

    const orders = await Order.find({ customer: customer._id })
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, { customer, orders }, 'Customer details fetched.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getCustomers, getCustomerById };
