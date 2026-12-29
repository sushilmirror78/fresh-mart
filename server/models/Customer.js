const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    houseNumber: { type: String, trim: true, default: '' },
    street: { type: String, trim: true, default: '' },
    landmark: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: 'Ratlam' },
    state: { type: String, trim: true, default: 'Madhya Pradesh' },
    pinCode: { type: String, trim: true, default: '457001' },
  },
  { _id: false }
);

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number'],
    },
    alternatePhone: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: addressSchema,
      default: () => ({}),
    },
    totalOrders: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPurchase: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastOrderAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

customerSchema.index({ name: 1 });
customerSchema.index({ totalPurchase: -1 });

module.exports = mongoose.model('Customer', customerSchema);
