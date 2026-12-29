const mongoose = require('mongoose');
const { slugify } = require('../utils/sanitize');

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [160, 'Product name cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 40,
    },
    brand: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    unit: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    images: {
      type: [productImageSchema],
      default: [],
    },
    mrp: {
      type: Number,
      required: true,
      min: [0, 'MRP cannot be negative'],
      default: 0,
    },
    sellingPrice: {
      type: Number,
      required: true,
      min: [0, 'Selling price cannot be negative'],
      default: 0,
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: [0, 'Stock quantity cannot be negative'],
      default: 0,
    },
    minStockAlert: {
      type: Number,
      min: [0, 'Minimum stock alert cannot be negative'],
      default: 5,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDemoData: {
      type: Boolean,
      default: false,
    },
    priceConfigured: {
      type: Boolean,
      default: true,
    },
    totalSold: {
      type: Number,
      default: 0,
      min: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('discountAmount').get(function () {
  if (!this.priceConfigured || this.mrp <= 0 || this.sellingPrice <= 0) return 0;
  return Math.max(0, Number((this.mrp - this.sellingPrice).toFixed(2)));
});

productSchema.virtual('discountPercent').get(function () {
  if (!this.priceConfigured || this.mrp <= 0 || this.sellingPrice <= 0) return 0;
  if (this.sellingPrice >= this.mrp) return 0;
  return Math.round(((this.mrp - this.sellingPrice) / this.mrp) * 100);
});

productSchema.virtual('inStock').get(function () {
  return this.priceConfigured && this.sellingPrice > 0 && this.stockQuantity > 0;
});

productSchema.virtual('isLowStock').get(function () {
  return this.stockQuantity > 0 && this.stockQuantity <= this.minStockAlert;
});

productSchema.index({ name: 'text', brand: 'text', description: 'text', sku: 'text', tags: 'text' });
productSchema.index({ isActive: 1, category: 1, sellingPrice: 1 });
productSchema.index({ isActive: 1, isFeatured: 1 });
productSchema.index({ isActive: 1, isBestSeller: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ totalSold: -1 });

productSchema.pre('validate', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = `${slugify(this.name)}-${Date.now().toString(36).slice(-4)}`;
  } else if (!this.slug && this.name) {
    this.slug = `${slugify(this.name)}-${Date.now().toString(36).slice(-4)}`;
  }
  if (this.sellingPrice > 0 && this.mrp > 0 && this.sellingPrice > this.mrp) {
    return next(new Error('Selling price cannot exceed MRP'));
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
