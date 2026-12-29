const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const { sendSuccess } = require('../utils/responseHandler');

// GET /api/dashboard/stats
const getStats = async (_req, res, next) => {
  try {
    const [
      revenueAgg,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalProducts,
      totalCustomers,
      lowStockProducts,
      outOfStockProducts,
      statusBreakdown,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      Order.countDocuments({}),
      Order.countDocuments({ status: 'Pending' }),
      Order.countDocuments({ status: 'Delivered' }),
      Product.countDocuments({}),
      Customer.countDocuments({}),
      Product.find({
        $expr: {
          $and: [{ $gt: ['$stockQuantity', 0] }, { $lte: ['$stockQuantity', '$minStockAlert'] }],
        },
      })
        .select('name sku stockQuantity minStockAlert category')
        .populate('category', 'name')
        .sort({ stockQuantity: 1 })
        .limit(8)
        .lean(),
      Product.countDocuments({ stockQuantity: 0 }),
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;
    const statusMap = {};
    for (const st of Order.ORDER_STATUSES) {
      statusMap[st] = 0;
    }
    for (const row of statusBreakdown) {
      statusMap[row._id] = row.count;
    }

    const orderStatusChart = Object.entries(statusMap).map(([status, count]) => ({
      status,
      count,
    }));

    return sendSuccess(
      res,
      {
        totalRevenue,
        totalOrders,
        pendingOrders,
        completedOrders,
        totalProducts,
        totalCustomers,
        lowStockCount: lowStockProducts.length,
        outOfStockProducts,
        lowStockProducts,
        orderStatusChart,
      },
      'Dashboard statistics fetched.'
    );
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/sales?days=14
const getSalesAnalytics = async (req, res, next) => {
  try {
    const days = Math.min(90, Math.max(7, parseInt(req.query.days, 10) || 14));
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

    const salesAgg = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $ne: 'Cancelled' },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const map = new Map(salesAgg.map((r) => [r._id, r]));
    const timeline = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const entry = map.get(key);
      timeline.push({
        date: key,
        label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        revenue: entry ? Math.round(entry.revenue * 100) / 100 : 0,
        orders: entry ? entry.orders : 0,
      });
    }

    return sendSuccess(res, timeline, 'Sales analytics fetched.');
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/recent-orders
const getRecentOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();
    return sendSuccess(res, orders, 'Recent orders fetched.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats, getSalesAnalytics, getRecentOrders };
