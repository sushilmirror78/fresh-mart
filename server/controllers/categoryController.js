const Category = require('../models/Category');
const Product = require('../models/Product');
const { persistUploadedFile } = require('../middleware/uploadMiddleware');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const { slugify } = require('../utils/sanitize');

// GET /api/categories
const getCategories = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true' && Boolean(req.admin);
    const filter = includeInactive ? {} : { isActive: true };

    const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 }).lean();

    const counts = await Product.aggregate([
      ...(includeInactive ? [] : [{ $match: { isActive: true } }]),
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }));

    return sendSuccess(res, enriched, 'Categories fetched successfully.');
  } catch (err) {
    next(err);
  }
};

// GET /api/categories/admin (includes inactive and total product counts)
const getAdminCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find({}).sort({ sortOrder: 1, name: 1 }).lean();
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }));

    return sendSuccess(res, enriched, 'Categories fetched successfully.');
  } catch (err) {
    next(err);
  }
};

// POST /api/categories
const createCategory = async (req, res, next) => {
  try {
    const { name, description = '', sortOrder = 0, isActive = true, image = '' } = req.body;

    if (!name || !String(name).trim()) {
      return sendError(res, 'Category name is required.', 400);
    }

    const existing = await Category.findOne({
      slug: slugify(name),
    });
    if (existing) {
      return sendError(res, 'A category with this name already exists.', 409);
    }

    let imageUrl = typeof image === 'string' ? image.trim() : '';
    let imagePublicId = '';

    if (req.file) {
      const uploaded = await persistUploadedFile(req.file, 'fresh-mart/categories');
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const category = await Category.create({
      name: String(name).trim(),
      description: String(description).trim(),
      image: imageUrl,
      imagePublicId,
      sortOrder: Number(sortOrder) || 0,
      isActive: isActive === true || isActive === 'true',
    });

    return sendSuccess(res, category, 'Category created successfully.', 201);
  } catch (err) {
    next(err);
  }
};

// PUT /api/categories/:id
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return sendError(res, 'Category not found.', 404);
    }

    const { name, description, sortOrder, isActive, image } = req.body;

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed) {
        return sendError(res, 'Category name cannot be empty.', 400);
      }
      const nextSlug = slugify(trimmed);
      const conflict = await Category.findOne({ slug: nextSlug, _id: { $ne: category._id } });
      if (conflict) {
        return sendError(res, 'Another category with this name already exists.', 409);
      }
      category.name = trimmed;
      category.slug = nextSlug;
    }

    if (description !== undefined) category.description = String(description).trim();
    if (sortOrder !== undefined) category.sortOrder = Number(sortOrder) || 0;
    if (isActive !== undefined) {
      category.isActive = isActive === true || isActive === 'true';
    }

    if (req.file) {
      const uploaded = await persistUploadedFile(req.file, 'fresh-mart/categories');
      category.image = uploaded.url;
      category.imagePublicId = uploaded.publicId;
    } else if (typeof image === 'string') {
      category.image = image.trim();
    }

    await category.save();
    return sendSuccess(res, category, 'Category updated successfully.');
  } catch (err) {
    next(err);
  }
};

// DELETE /api/categories/:id
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return sendError(res, 'Category not found.', 404);
    }

    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0) {
      const reassignTo = req.body?.reassignTo || req.query?.reassignTo;
      if (!reassignTo) {
        return sendError(
          res,
          `Cannot delete "${category.name}" because it contains ${productCount} product(s). Please reassign those products to another category first.`,
          400
        );
      }
      if (String(reassignTo) === String(category._id)) {
        return sendError(res, 'Target reassignment category must be different.', 400);
      }
      const targetCat = await Category.findById(reassignTo);
      if (!targetCat) {
        return sendError(res, 'Target reassignment category was not found.', 404);
      }
      await Product.updateMany(
        { category: category._id },
        { $set: { category: targetCat._id } }
      );
    }

    await category.deleteOne();
    return sendSuccess(res, null, 'Category deleted successfully.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
