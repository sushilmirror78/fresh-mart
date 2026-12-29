const Order = require('../models/Order');
const {
  createOrderTransactionally,
  restoreStockForCancelledOrder,
  getOrCreateSettings,
} = require('../services/orderService');
const { generateWhatsAppUrl } = require('../services/whatsappService');
const { buildInvoiceData } = require('../services/invoiceService');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const { escapeRegex, normalizePhone } = require('../utils/sanitize');

const ALLOWED_TRANSITIONS = {
  Pending: ['Confirmed', 'Processing', 'Cancelled'],
  Confirmed: ['Processing', 'Out for Delivery', 'Cancelled'],
  Processing: ['Out for Delivery', 'Delivered', 'Cancelled'],
  'Out for Delivery': ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

// POST /api/orders (Public — customer checkout)
const createOrder = async (req, res, next) => {
  try {
    const { order, settings, duplicate } = await createOrderTransactionally(req.body);
    const whatsapp = generateWhatsAppUrl(order, settings);

    return sendSuccess(
      res,
      {
        order,
        whatsapp,
        duplicate,
      },
      duplicate
        ? 'Your order was already submitted and retrieved safely.'
        : 'Order placed successfully! You can now confirm your order on WhatsApp.',
      duplicate ? 200 : 201
    );
  } catch (err) {
    next(err);
  }
};

// POST /api/orders/track (Public — requires orderId AND verified customer phone)
const trackOrder = async (req, res, next) => {
  try {
    const { orderId, phone, trackingToken } = req.body;

    if (!phone || (!orderId && !trackingToken)) {
      return sendError(
        res,
        'Please provide your Order ID and registered 10-digit mobile number.',
        400
      );
    }

    const cleanedPhone = normalizePhone(phone);
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      return sendError(res, 'Please enter a valid 10-digit mobile number.', 400);
    }

    const query = {
      'customerDetails.phone': cleanedPhone,
    };

    if (orderId) {
      query.orderId = String(orderId).trim().toUpperCase();
    } else if (trackingToken) {
      query.trackingToken = String(trackingToken).trim().toUpperCase();
    }

    const order = await Order.findOne(query).lean();
    if (!order) {
      return sendError(
        res,
        'No order found matching that Order ID and mobile number.',
        404
      );
    }

    const settings = await getOrCreateSettings();
    const whatsapp = generateWhatsAppUrl(order, settings);

    return sendSuccess(
      res,
      { order, whatsapp },
      'Order details retrieved.'
    );
  } catch (err) {
    next(err);
  }
};

// GET /api/orders (Admin only)
const getOrders = async (req, res, next) => {
  try {
    const {
      search = '',
      status = '',
      paymentMethod = '',
      dateFrom = '',
      dateTo = '',
      page = 1,
      limit = 20,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const filter = {};

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [
        { orderId: regex },
        { 'customerDetails.name': regex },
        { 'customerDetails.phone': regex },
      ];
    }

    if (status && Order.ORDER_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (paymentMethod && ['Cash on Delivery', 'UPI'].includes(paymentMethod)) {
      filter.paymentMethod = paymentMethod;
    }

    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const [total, orders] = await Promise.all([
      Order.countDocuments(filter),
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return sendSuccess(res, orders, 'Orders fetched successfully.', 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:id (Admin only)
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer', 'name phone totalOrders totalPurchase');
    if (!order) {
      return sendError(res, 'Order not found.', 404);
    }
    const settings = await getOrCreateSettings();
    const whatsapp = generateWhatsAppUrl(order, settings);
    const invoice = buildInvoiceData(order, settings);

    return sendSuccess(res, { order, whatsapp, invoice }, 'Order fetched successfully.');
  } catch (err) {
    next(err);
  }
};

// PATCH /api/orders/:id/status (Admin only)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note = '', paymentStatus } = req.body;

    if (!status || !Order.ORDER_STATUSES.includes(status)) {
      return sendError(res, 'Invalid order status.', 400);
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return sendError(res, 'Order not found.', 404);
    }

    if (status !== order.status) {
      const allowed = ALLOWED_TRANSITIONS[order.status] || [];
      if (!allowed.includes(status)) {
        return sendError(
          res,
          `Cannot change order status from "${order.status}" to "${status}".`,
          400
        );
      }

      if (status === 'Cancelled') {
        await restoreStockForCancelledOrder(order, req.admin?.name || 'Admin');
        order.cancellationReason = note || 'Cancelled by admin';
      }

      order.status = status;
      order.statusHistory.push({
        status,
        note: note || `Status updated to ${status}`,
        changedBy: req.admin?.name || 'Admin',
        changedAt: new Date(),
      });
    }

    if (
      paymentStatus &&
      ['Pending', 'Arranged with Store', 'Paid', 'Refunded'].includes(paymentStatus)
    ) {
      order.paymentStatus = paymentStatus;
    } else if (status === 'Delivered' && order.paymentStatus !== 'Paid') {
      order.paymentStatus = 'Paid';
    }

    await order.save();
    return sendSuccess(res, order, `Order status updated to ${order.status}.`);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder,
  trackOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
};
