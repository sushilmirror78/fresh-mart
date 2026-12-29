const mongoose = require('mongoose');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const Customer = require('../models/Customer');
const StoreSettings = require('../models/StoreSettings');
const InventoryLog = require('../models/InventoryLog');
const { supportsTransactions } = require('../config/db');
const { generateOrderId, generateTrackingToken } = require('../utils/generateOrderId');

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const getOrCreateSettings = async (session = null) => {
  const query = StoreSettings.findOne({ storeKey: 'default' });
  if (session) query.session(session);
  let settings = await query;
  if (!settings) {
    const created = await StoreSettings.create([{ storeKey: 'default' }], session ? { session } : {});
    settings = created[0];
  }
  return settings;
};

const evaluateCoupon = async (rawCode, subtotal, session = null) => {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { coupon: null, discount: 0 };

  const query = Coupon.findOne({ code });
  if (session) query.session(session);
  const coupon = await query;

  if (!coupon) {
    const err = new Error(`Coupon "${code}" was not found.`);
    err.statusCode = 400;
    throw err;
  }
  if (!coupon.isActive) {
    const err = new Error(`Coupon "${code}" is currently inactive.`);
    err.statusCode = 400;
    throw err;
  }
  if (new Date(coupon.expiryDate) < new Date()) {
    const err = new Error(`Coupon "${code}" has expired.`);
    err.statusCode = 400;
    throw err;
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    const err = new Error(`Coupon "${code}" has reached its usage limit.`);
    err.statusCode = 400;
    throw err;
  }
  if (subtotal < coupon.minOrderAmount) {
    const err = new Error(
      `Minimum order amount of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} is required for coupon "${code}".`
    );
    err.statusCode = 400;
    throw err;
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount !== null && coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = round2(Math.min(discount, subtotal));
  return { coupon, discount };
};

const calculateDeliveryFee = (subtotalAfterDiscount, settings) => {
  const baseFee = Number(settings?.deliveryCharge || 0);
  const threshold = Number(settings?.freeDeliveryThreshold || 0);
  if (baseFee <= 0) return 0;
  if (threshold > 0 && subtotalAfterDiscount >= threshold) return 0;
  return round2(baseFee);
};

const createOrderTransactionally = async (payload) => {
  const {
    customerDetails,
    shippingAddress,
    deliveryInstructions = '',
    items,
    couponCode = '',
    paymentMethod = 'Cash on Delivery',
    idempotencyKey = '',
  } = payload;

  // Deduplication check before doing any writes
  if (idempotencyKey) {
    const existing = await Order.findOne({ idempotencyKey }).lean();
    if (existing) {
      const settings = await getOrCreateSettings();
      return { order: existing, settings, duplicate: true };
    }
  }

  // Merge duplicate productIds in cart payload
  const qtyMap = new Map();
  for (const item of items) {
    const pid = String(item.productId || item.product);
    const qty = Number(item.quantity);
    qtyMap.set(pid, (qtyMap.get(pid) || 0) + qty);
  }

  const useTx = supportsTransactions();
  const session = useTx ? await mongoose.startSession() : null;
  const decrementedItems = [];

  const execute = async (activeSession) => {
    const settings = await getOrCreateSettings(activeSession);

    if (paymentMethod === 'UPI' && !settings.upiEnabled) {
      const err = new Error('UPI payment is not currently configured by the store. Please select Cash on Delivery.');
      err.statusCode = 400;
      throw err;
    }

    const orderItems = [];
    let subtotal = 0;

    for (const [productId, quantity] of qtyMap.entries()) {
      const query = Product.findById(productId);
      if (activeSession) query.session(activeSession);
      const product = await query;

      if (!product || !product.isActive) {
        const err = new Error('One of the products in your cart is no longer available.');
        err.statusCode = 400;
        throw err;
      }

      if (!product.priceConfigured || product.sellingPrice <= 0) {
        const err = new Error(
          `"${product.name}" does not have a configured selling price yet and cannot be ordered online.`
        );
        err.statusCode = 400;
        throw err;
      }

      // Atomic conditional stock decrement to prevent overselling
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: product._id,
          isActive: true,
          stockQuantity: { $gte: quantity },
        },
        {
          $inc: { stockQuantity: -quantity, totalSold: quantity },
        },
        {
          new: true,
          ...(activeSession ? { session: activeSession } : {}),
        }
      );

      if (!updatedProduct) {
        const err = new Error(
          `Insufficient stock for "${product.name}". Only ${product.stockQuantity} left.`
        );
        err.statusCode = 409;
        throw err;
      }

      decrementedItems.push({
        productId: product._id,
        productName: product.name,
        sku: product.sku,
        quantity,
        previousStock: updatedProduct.stockQuantity + quantity,
        newStock: updatedProduct.stockQuantity,
      });

      const itemTotal = round2(product.sellingPrice * quantity);
      subtotal = round2(subtotal + itemTotal);

      orderItems.push({
        product: product._id,
        productName: product.name,
        brand: product.brand || '',
        sku: product.sku || '',
        unit: product.unit || '',
        image: product.images?.[0]?.url || '',
        mrp: product.mrp,
        sellingPrice: product.sellingPrice,
        quantity,
        itemTotal,
      });
    }

    if (settings.minOrderValue > 0 && subtotal < settings.minOrderValue) {
      const err = new Error(
        `Minimum order value is ₹${settings.minOrderValue.toLocaleString('en-IN')}.`
      );
      err.statusCode = 400;
      throw err;
    }

    // Validate coupon on backend
    let coupon = null;
    let discount = 0;
    if (couponCode) {
      const result = await evaluateCoupon(couponCode, subtotal, activeSession);
      coupon = result.coupon;
      discount = result.discount;

      if (coupon) {
        const updatedCoupon = await Coupon.findOneAndUpdate(
          {
            _id: coupon._id,
            isActive: true,
            ...(coupon.usageLimit !== null ? { usedCount: { $lt: coupon.usageLimit } } : {}),
          },
          { $inc: { usedCount: 1 } },
          { new: true, ...(activeSession ? { session: activeSession } : {}) }
        );
        if (!updatedCoupon) {
          const err = new Error(`Coupon "${coupon.code}" has reached its usage limit.`);
          err.statusCode = 400;
          throw err;
        }
      }
    }

    const deliveryFee = calculateDeliveryFee(Math.max(0, subtotal - discount), settings);
    const totalAmount = round2(Math.max(0, subtotal - discount) + deliveryFee);

    // Upsert Customer record
    const phone = customerDetails.phone;
    const customerQuery = Customer.findOne({ phone });
    if (activeSession) customerQuery.session(activeSession);
    let customer = await customerQuery;

    if (customer) {
      customer.name = customerDetails.name;
      if (customerDetails.alternatePhone) {
        customer.alternatePhone = customerDetails.alternatePhone;
      }
      customer.address = {
        houseNumber: shippingAddress.houseNumber,
        street: shippingAddress.street,
        landmark: shippingAddress.landmark || '',
        city: shippingAddress.city,
        state: shippingAddress.state,
        pinCode: shippingAddress.pinCode,
      };
      customer.totalOrders += 1;
      customer.totalPurchase = round2(customer.totalPurchase + totalAmount);
      customer.lastOrderAt = new Date();
      await customer.save(activeSession ? { session: activeSession } : undefined);
    } else {
      const created = await Customer.create(
        [
          {
            name: customerDetails.name,
            phone,
            alternatePhone: customerDetails.alternatePhone || '',
            address: {
              houseNumber: shippingAddress.houseNumber,
              street: shippingAddress.street,
              landmark: shippingAddress.landmark || '',
              city: shippingAddress.city,
              state: shippingAddress.state,
              pinCode: shippingAddress.pinCode,
            },
            totalOrders: 1,
            totalPurchase: totalAmount,
            lastOrderAt: new Date(),
          },
        ],
        activeSession ? { session: activeSession } : undefined
      );
      customer = created[0];
    }

    // Generate unique Order ID
    let orderId = generateOrderId();
    for (let i = 0; i < 3; i++) {
      const exists = await Order.findOne({ orderId }).select('_id').lean();
      if (!exists) break;
      orderId = generateOrderId();
    }

    const orderDoc = {
      orderId,
      trackingToken: generateTrackingToken(),
      ...(idempotencyKey ? { idempotencyKey } : {}),
      customer: customer._id,
      customerDetails: {
        name: customerDetails.name,
        phone,
        alternatePhone: customerDetails.alternatePhone || '',
      },
      shippingAddress: {
        houseNumber: shippingAddress.houseNumber,
        street: shippingAddress.street,
        landmark: shippingAddress.landmark || '',
        city: shippingAddress.city,
        state: shippingAddress.state,
        pinCode: shippingAddress.pinCode,
      },
      deliveryInstructions,
      items: orderItems,
      subtotal,
      couponCode: coupon ? coupon.code : '',
      discount,
      deliveryFee,
      totalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'UPI' ? 'Arranged with Store' : 'Pending',
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          note: 'Order placed online.',
          changedBy: 'Customer',
          changedAt: new Date(),
        },
      ],
    };

    const createdOrders = await Order.create(
      [orderDoc],
      activeSession ? { session: activeSession } : undefined
    );
    const order = createdOrders[0];

    // Write inventory audit logs
    const logs = decrementedItems.map((entry) => ({
      product: entry.productId,
      productName: entry.productName,
      sku: entry.sku,
      changeType: 'sale',
      quantityChange: -entry.quantity,
      previousStock: entry.previousStock,
      newStock: entry.newStock,
      reason: `Order placed (${order.orderId})`,
      referenceOrderId: order.orderId,
      performedBy: 'Customer',
    }));
    await InventoryLog.insertMany(logs, activeSession ? { session: activeSession } : undefined);

    return { order, settings, duplicate: false };
  };

  try {
    if (session) {
      let result;
      await session.withTransaction(async () => {
        result = await execute(session);
      });
      return result;
    }
    return await execute(null);
  } catch (err) {
    // Manual compensating rollback when running standalone MongoDB without transactions
    if (!session && decrementedItems.length > 0) {
      for (const entry of decrementedItems) {
        try {
          await Product.findByIdAndUpdate(entry.productId, {
            $inc: { stockQuantity: entry.quantity, totalSold: -entry.quantity },
          });
        } catch (rollbackErr) {
          console.error('Stock rollback failed:', rollbackErr.message);
        }
      }
    }
    throw err;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const restoreStockForCancelledOrder = async (order, performedBy = 'Admin') => {
  if (!order || order.stockRestored) return;

  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    const prev = product.stockQuantity;
    const next = prev + item.quantity;
    product.stockQuantity = next;
    product.totalSold = Math.max(0, product.totalSold - item.quantity);
    await product.save();

    await InventoryLog.create({
      product: product._id,
      productName: product.name,
      sku: product.sku,
      changeType: 'cancellation',
      quantityChange: item.quantity,
      previousStock: prev,
      newStock: next,
      reason: `Stock restored from cancelled order (${order.orderId})`,
      referenceOrderId: order.orderId,
      performedBy,
    });
  }

  order.stockRestored = true;
};

module.exports = {
  getOrCreateSettings,
  evaluateCoupon,
  calculateDeliveryFee,
  createOrderTransactionally,
  restoreStockForCancelledOrder,
};
