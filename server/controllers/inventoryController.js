const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');
const { sendSuccess, sendError } = require('../utils/responseHandler');

// GET /api/inventory (Admin only)
const getInventoryOverview = async (req, res, next) => {
  try {
    const { filter = 'all' } = req.query;
    const query = {};

    if (filter === 'low') {
      query.$expr = {
        $and: [{ $gt: ['$stockQuantity', 0] }, { $lte: ['$stockQuantity', '$minStockAlert'] }],
      };
    } else if (filter === 'out') {
      query.stockQuantity = 0;
    }

    const [products, logs, summary] = await Promise.all([
      Product.find(query)
        .populate('category', 'name')
        .sort({ stockQuantity: 1, name: 1 })
        .lean(),
      InventoryLog.find({})
        .sort({ createdAt: -1 })
        .limit(40)
        .lean(),
      Product.aggregate([
        {
          $group: {
            _id: null,
            totalSkus: { $sum: 1 },
            totalUnits: { $sum: '$stockQuantity' },
            outOfStock: {
              $sum: { $cond: [{ $eq: ['$stockQuantity', 0] }, 1, 0] },
            },
            lowStock: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gt: ['$stockQuantity', 0] },
                      { $lte: ['$stockQuantity', '$minStockAlert'] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    return sendSuccess(
      res,
      {
        summary: summary[0] || { totalSkus: 0, totalUnits: 0, outOfStock: 0, lowStock: 0 },
        products,
        logs,
      },
      'Inventory overview fetched.'
    );
  } catch (err) {
    next(err);
  }
};

// PATCH /api/inventory/:productId (Admin only)
const adjustStock = async (req, res, next) => {
  try {
    const { newStock, changeType = 'adjustment', reason = '' } = req.body;
    const parsedStock = Number(newStock);

    if (Number.isNaN(parsedStock) || parsedStock < 0 || !Number.isInteger(parsedStock)) {
      return sendError(res, 'New stock quantity must be a non-negative whole number.', 400);
    }

    const validTypes = ['restock', 'return', 'adjustment'];
    if (!validTypes.includes(changeType)) {
      return sendError(res, 'Invalid stock change type.', 400);
    }

    const product = await Product.findById(req.params.productId);
    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    const previousStock = product.stockQuantity;
    const quantityChange = parsedStock - previousStock;

    product.stockQuantity = parsedStock;
    await product.save();

    const log = await InventoryLog.create({
      product: product._id,
      productName: product.name,
      sku: product.sku,
      changeType,
      quantityChange,
      previousStock,
      newStock: parsedStock,
      reason: reason || `Manual stock ${changeType}`,
      performedBy: req.admin?.name || 'Admin',
    });

    return sendSuccess(res, { product, log }, 'Stock updated successfully.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getInventoryOverview, adjustStock };
