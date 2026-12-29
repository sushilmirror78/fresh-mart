const mongoose = require('mongoose');

const storeSettingsSchema = new mongoose.Schema(
  {
    storeKey: {
      type: String,
      default: 'default',
      unique: true,
    },
    storeName: {
      type: String,
      default: 'Savariya Kirana Store',
      trim: true,
    },
    brandName: {
      type: String,
      default: 'Fresh Mart',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Your Daily Needs, Delivered Fresh!',
      trim: true,
    },
    announcementText: {
      type: String,
      default: 'Welcome to Fresh Mart by Savariya Kirana Store — Fresh groceries delivered in Ratlam (457001)!',
      trim: true,
    },
    logo: {
      type: String,
      default: '/logo.png',
      trim: true,
    },
    phone: {
      type: String,
      default: '6264589290',
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: '6264589290',
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
    },
    address: {
      type: String,
      default: 'Ratlam, Madhya Pradesh, India',
      trim: true,
    },
    city: {
      type: String,
      default: 'Ratlam',
      trim: true,
    },
    state: {
      type: String,
      default: 'Madhya Pradesh',
      trim: true,
    },
    pinCode: {
      type: String,
      default: '457001',
      trim: true,
    },
    openingHours: {
      type: String,
      default: 'Mon - Sun: 8:00 AM – 9:30 PM',
      trim: true,
    },
    deliveryCharge: {
      type: Number,
      default: 0,
      min: 0,
    },
    minOrderValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    freeDeliveryThreshold: {
      type: Number,
      default: 0,
      min: 0,
    },
    upiEnabled: {
      type: Boolean,
      default: false,
    },
    upiId: {
      type: String,
      default: '',
      trim: true,
    },
    upiNote: {
      type: String,
      default: 'UPI payment is arranged directly with Savariya Kirana Store upon order confirmation.',
      trim: true,
    },
    heroBanner: {
      title: { type: String, default: 'Your Daily Needs, Delivered Fresh!' },
      subtitle: {
        type: String,
        default: 'Quality biscuits, snacks, chocolates, namkeen, papad & everyday essentials from Savariya Kirana Store, Ratlam.',
      },
      ctaText: { type: String, default: 'Shop Now' },
      ctaLink: { type: String, default: '/shop' },
      image: { type: String, default: '' },
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);
