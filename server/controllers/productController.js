const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const InventoryLog = require('../models/InventoryLog');
const { persistUploadedFile } = require('../middleware/uploadMiddleware');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const { escapeRegex, slugify } = require('../utils/sanitize');

const parseBoolean = (val, fallback = false) => {
  if (val === undefined || val === null || val === '') return fallback;
  return val === true || val === 'true' || val === '1';
};

// GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      minPrice,
      maxPrice,
      inStock,
      featured,
      bestSeller,
      sort = 'newest',
      page = 1,
      limit = 12,
      includeInactive = 'false',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
    const filter = {};

    const allowInactive = includeInactive === 'true' && Boolean(req.admin);
    if (!allowInactive) {
      filter.isActive = true;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [
        { name: regex },
        { brand: regex },
        { sku: regex },
        { description: regex },
        { tags: regex },
      ];
    }

    if (category && String(category).trim()) {
      const catValue = String(category).trim();
      if (mongoose.Types.ObjectId.isValid(catValue)) {
        filter.category = catValue;
      } else {
        const foundCat = await Category.findOne({ slug: catValue.toLowerCase() })
          .select('_id')
          .lean();
        if (foundCat) {
          filter.category = foundCat._id;
        } else {
          return sendSuccess(
            res,
            [],
            'Products fetched successfully.',
            200,
            { total: 0, page: pageNum, limit: limitNum, totalPages: 0 }
          );
        }
      }
    }

    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (!Number.isNaN(min) && min >= 0) {
        filter.sellingPrice = { ...(filter.sellingPrice || {}), $gte: min };
        filter.priceConfigured = true;
      }
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (!Number.isNaN(max) && max >= 0) {
        filter.sellingPrice = { ...(filter.sellingPrice || {}), $lte: max };
        filter.priceConfigured = true;
      }
    }

    if (inStock === 'true') {
      filter.stockQuantity = { $gt: 0 };
      filter.priceConfigured = true;
      filter.sellingPrice = { ...(filter.sellingPrice || {}), $gt: 0 };
    } else if (inStock === 'false') {
      filter.stockQuantity = 0;
    }

    if (featured === 'true') filter.isFeatured = true;
    if (bestSeller === 'true') filter.isBestSeller = true;

    let sortQuery = { createdAt: -1 };
    switch (sort) {
      case 'price_asc':
        sortQuery = { priceConfigured: -1, sellingPrice: 1, name: 1 };
        break;
      case 'price_desc':
        sortQuery = { priceConfigured: -1, sellingPrice: -1, name: 1 };
        break;
      case 'name_asc':
        sortQuery = { name: 1 };
        break;
      case 'name_desc':
        sortQuery = { name: -1 };
        break;
      case 'best_selling':
        sortQuery = { totalSold: -1, isBestSeller: -1, createdAt: -1 };
        break;
      case 'stock_asc':
        sortQuery = { stockQuantity: 1, name: 1 };
        break;
      case 'newest':
      default:
        sortQuery = { createdAt: -1 };
        break;
    }

    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortQuery)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
    ]);

    return sendSuccess(res, products, 'Products fetched successfully.', 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/admin (admin listing with inactive & filters)
const getAdminProducts = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      status = '',
      stockStatus = '',
      sort = 'newest',
      page = 1,
      limit = 20,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const filter = {};

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ name: regex }, { brand: regex }, { sku: regex }];
    }

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      filter.category = category;
    }

    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;

    if (stockStatus === 'out') {
      filter.stockQuantity = 0;
    } else if (stockStatus === 'low') {
      filter.$expr = {
        $and: [{ $gt: ['$stockQuantity', 0] }, { $lte: ['$stockQuantity', '$minStockAlert'] }],
      };
    } else if (stockStatus === 'unconfigured') {
      filter.priceConfigured = false;
    }

    let sortQuery = { createdAt: -1 };
    if (sort === 'name_asc') sortQuery = { name: 1 };
    if (sort === 'stock_asc') sortQuery = { stockQuantity: 1 };
    if (sort === 'price_asc') sortQuery = { sellingPrice: 1 };
    if (sort === 'price_desc') sortQuery = { sellingPrice: -1 };

    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortQuery)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
    ]);

    return sendSuccess(res, products, 'Admin products fetched.', 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id (accepts Mongo ObjectId OR slug)
const getProductById = async (req, res, next) => {
  try {
    const param = req.params.id;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(param)) {
      product = await Product.findById(param).populate('category', 'name slug');
    }
    if (!product) {
      product = await Product.findOne({ slug: param.toLowerCase() }).populate(
        'category',
        'name slug'
      );
    }

    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    if (!product.isActive && !req.admin) {
      return sendError(res, 'Product not found.', 404);
    }

    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category?._id || product.category,
      isActive: true,
    })
      .populate('category', 'name slug')
      .limit(4)
      .sort({ isBestSeller: -1, createdAt: -1 });

    return sendSuccess(res, { product, related }, 'Product fetched successfully.');
  } catch (err) {
    next(err);
  }
};

// POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      sku,
      brand = '',
      category,
      description = '',
      unit = '',
      mrp = 0,
      sellingPrice = 0,
      stockQuantity = 0,
      minStockAlert = 5,
      isFeatured,
      isBestSeller,
      isActive,
      isDemoData,
      tags,
      existingImages,
    } = req.body;

    if (!name || !String(name).trim()) {
      return sendError(res, 'Product name is required.', 400);
    }
    if (!sku || !String(sku).trim()) {
      return sendError(res, 'SKU is required.', 400);
    }
    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      return sendError(res, 'Please select a valid category.', 400);
    }

    const catExists = await Category.findById(category);
    if (!catExists) {
      return sendError(res, 'Selected category does not exist.', 400);
    }

    const mrpNum = Number(mrp);
    const priceNum = Number(sellingPrice);
    const stockNum = Number(stockQuantity);
    const minAlertNum = Number(minStockAlert);

    if (Number.isNaN(mrpNum) || mrpNum < 0) return sendError(res, 'MRP must be 0 or greater.', 400);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      return sendError(res, 'Selling price must be 0 or greater.', 400);
    }
    if (priceNum > 0 && mrpNum > 0 && priceNum > mrpNum) {
      return sendError(res, 'Selling price cannot be greater than MRP.', 400);
    }
    if (Number.isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
      return sendError(res, 'Stock quantity must be a non-negative whole number.', 400);
    }

    const images = [];
    if (existingImages) {
      const parsed = Array.isArray(existingImages)
        ? existingImages
        : typeof existingImages === 'string'
        ? JSON.parse(existingImages)
        : [];
      for (const img of parsed) {
        if (img && img.url) images.push({ url: String(img.url).trim(), publicId: img.publicId || '', alt: img.alt || name });
      }
    }

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploaded = await persistUploadedFile(file, 'fresh-mart/products');
        images.push({ url: uploaded.url, publicId: uploaded.publicId, alt: name });
      }
    }

    const tagList = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean)
      : typeof tags === 'string'
      ? tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const priceConfigured = priceNum > 0;
    const baseSlug = slugify(name);
    const existingSlug = await Product.findOne({ slug: baseSlug }).lean();
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const product = await Product.create({
      name: String(name).trim(),
      slug: finalSlug,
      sku: String(sku).trim().toUpperCase(),
      brand: String(brand).trim(),
      category,
      description: String(description).trim(),
      unit: String(unit).trim(),
      images,
      mrp: mrpNum > 0 ? mrpNum : priceNum,
      sellingPrice: priceNum,
      stockQuantity: stockNum,
      minStockAlert: Number.isNaN(minAlertNum) ? 5 : Math.max(0, minAlertNum),
      isFeatured: parseBoolean(isFeatured, false),
      isBestSeller: parseBoolean(isBestSeller, false),
      isActive: parseBoolean(isActive, true),
      isDemoData: parseBoolean(isDemoData, false),
      priceConfigured,
      tags: tagList,
    });

    await InventoryLog.create({
      product: product._id,
      productName: product.name,
      sku: product.sku,
      changeType: 'initial',
      quantityChange: stockNum,
      previousStock: 0,
      newStock: stockNum,
      reason: 'Initial stock on product creation',
      performedBy: req.admin?.name || 'Admin',
    });

    const populated = await Product.findById(product._id).populate('category', 'name slug');
    return sendSuccess(res, populated, 'Product created successfully.', 201);
  } catch (err) {
    next(err);
  }
};

// PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    const previousStock = product.stockQuantity;
    const {
      name,
      sku,
      brand,
      category,
      description,
      unit,
      mrp,
      sellingPrice,
      stockQuantity,
      minStockAlert,
      isFeatured,
      isBestSeller,
      isActive,
      isDemoData,
      tags,
      existingImages,
    } = req.body;

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed) return sendError(res, 'Product name cannot be empty.', 400);
      product.name = trimmed;
    }

    if (sku !== undefined) {
      const nextSku = String(sku).trim().toUpperCase();
      if (!nextSku) return sendError(res, 'SKU cannot be empty.', 400);
      product.sku = nextSku;
    }

    if (brand !== undefined) product.brand = String(brand).trim();
    if (description !== undefined) product.description = String(description).trim();
    if (unit !== undefined) product.unit = String(unit).trim();

    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return sendError(res, 'Invalid category ID.', 400);
      }
      const catExists = await Category.findById(category);
      if (!catExists) return sendError(res, 'Category does not exist.', 404);
      product.category = category;
    }

    const nextMrp = mrp !== undefined ? Number(mrp) : product.mrp;
    const nextPrice = sellingPrice !== undefined ? Number(sellingPrice) : product.sellingPrice;

    if (Number.isNaN(nextMrp) || nextMrp < 0) return sendError(res, 'MRP must be 0 or greater.', 400);
    if (Number.isNaN(nextPrice) || nextPrice < 0) {
      return sendError(res, 'Selling price must be 0 or greater.', 400);
    }
    if (nextPrice > 0 && nextMrp > 0 && nextPrice > nextMrp) {
      return sendError(res, 'Selling price cannot exceed MRP.', 400);
    }

    product.mrp = nextMrp;
    product.sellingPrice = nextPrice;
    product.priceConfigured = nextPrice > 0;
    if (nextPrice > 0 && isDemoData === undefined) {
      product.isDemoData = false;
    } else if (isDemoData !== undefined) {
      product.isDemoData = parseBoolean(isDemoData, false);
    }

    if (stockQuantity !== undefined) {
      const nextStock = Number(stockQuantity);
      if (Number.isNaN(nextStock) || nextStock < 0 || !Number.isInteger(nextStock)) {
        return sendError(res, 'Stock quantity must be a non-negative whole number.', 400);
      }
      product.stockQuantity = nextStock;
    }

    if (minStockAlert !== undefined) {
      const nextAlert = Number(minStockAlert);
      if (!Number.isNaN(nextAlert) && nextAlert >= 0) {
        product.minStockAlert = nextAlert;
      }
    }

    if (isFeatured !== undefined) product.isFeatured = parseBoolean(isFeatured, product.isFeatured);
    if (isBestSeller !== undefined) {
      product.isBestSeller = parseBoolean(isBestSeller, product.isBestSeller);
    }
    if (isActive !== undefined) product.isActive = parseBoolean(isActive, product.isActive);

    if (tags !== undefined) {
      product.tags = Array.isArray(tags)
        ? tags.map((t) => String(t).trim()).filter(Boolean)
        : String(tags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
    }

    let images = existingImages !== undefined ? [] : [...product.images];
    if (existingImages !== undefined) {
      const parsed = Array.isArray(existingImages)
        ? existingImages
        : typeof existingImages === 'string' && existingImages.trim()
        ? JSON.parse(existingImages)
        : [];
      for (const img of parsed) {
        if (img && img.url) {
          images.push({
            url: String(img.url).trim(),
            publicId: img.publicId || '',
            alt: img.alt || product.name,
          });
        }
      }
    }

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploaded = await persistUploadedFile(file, 'fresh-mart/products');
        images.push({ url: uploaded.url, publicId: uploaded.publicId, alt: product.name });
      }
    }
    product.images = images;

    await product.save();

    if (product.stockQuantity !== previousStock) {
      await InventoryLog.create({
        product: product._id,
        productName: product.name,
        sku: product.sku,
        changeType: 'adjustment',
        quantityChange: product.stockQuantity - previousStock,
        previousStock,
        newStock: product.stockQuantity,
        reason: 'Updated via product edit',
        performedBy: req.admin?.name || 'Admin',
      });
    }

    const populated = await Product.findById(product._id).populate('category', 'name slug');
    return sendSuccess(res, populated, 'Product updated successfully.');
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    await product.deleteOne();
    return sendSuccess(res, null, 'Product deleted successfully.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProducts,
  getAdminProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
