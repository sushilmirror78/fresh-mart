require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');
const StoreSettings = require('../models/StoreSettings');
const { slugify } = require('../utils/sanitize');

const CATEGORIES = [
  {
    name: 'Biscuits',
    description: 'Crispy, creamy & tea-time biscuits for every family.',
    image: '/images/categories/biscuits.svg',
    sortOrder: 1,
  },
  {
    name: 'Chips & Snacks',
    description: 'Crunchy potato chips, puffs and evening munchies.',
    image: '/images/categories/chips-snacks.svg',
    sortOrder: 2,
  },
  {
    name: 'Chocolates',
    description: 'Rich milk chocolates, bars and sweet treats.',
    image: '/images/categories/chocolates.svg',
    sortOrder: 3,
  },
  {
    name: 'Toffee',
    description: 'Assorted candies, eclairs and fruity toffees.',
    image: '/images/categories/toffee.svg',
    sortOrder: 4,
  },
  {
    name: 'Namkeen & Bhujia',
    description: 'Authentic Ratlami sev, crisp bhujia & savoury mixtures.',
    image: '/images/categories/namkeen-bhujia.svg',
    sortOrder: 5,
  },
  {
    name: 'Papad',
    description: 'Traditional spiced & crispy papads ready to roast or fry.',
    image: '/images/categories/papad.svg',
    sortOrder: 6,
  },
  {
    name: 'Instant Food',
    description: 'Quick noodles, ready snacks & everyday pantry helpers.',
    image: '/images/categories/instant-food.svg',
    sortOrder: 7,
  },
];

// NOTE: All sample products intentionally ship with mrp=0, sellingPrice=0, stockQuantity=0,
// isDemoData=true, and priceConfigured=false so NO invented store prices or stock are published.
// The store administrator must enter real MRP, selling price, and stock via the Admin Panel.
const SAMPLE_PRODUCTS = [
  {
    name: '50-50',
    sku: 'FM-BIS-001',
    brand: 'Britannia',
    categoryName: 'Biscuits',
    description: 'Demo catalog entry. Please update pack size, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/biscuit-5050.svg',
    isFeatured: true,
    isBestSeller: false,
    tags: ['biscuit', 'sweet-salty', 'tea-time'],
  },
  {
    name: 'Good Day',
    sku: 'FM-BIS-002',
    brand: 'Britannia',
    categoryName: 'Biscuits',
    description: 'Demo catalog entry. Please update pack size, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/biscuit-goodday.svg',
    isFeatured: true,
    isBestSeller: true,
    tags: ['biscuit', 'butter', 'cookies'],
  },
  {
    name: 'Marie Gold',
    sku: 'FM-BIS-003',
    brand: 'Britannia',
    categoryName: 'Biscuits',
    description: 'Demo catalog entry. Please update pack size, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/biscuit-marie.svg',
    isFeatured: false,
    isBestSeller: true,
    tags: ['biscuit', 'marie', 'light'],
  },
  {
    name: 'Oreo',
    sku: 'FM-BIS-004',
    brand: 'Cadbury',
    categoryName: 'Biscuits',
    description: 'Demo catalog entry. Please update pack size, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/biscuit-oreo.svg',
    isFeatured: true,
    isBestSeller: true,
    tags: ['biscuit', 'cream', 'chocolate'],
  },
  {
    name: 'Parle-G',
    sku: 'FM-BIS-005',
    brand: 'Parle',
    categoryName: 'Biscuits',
    description: 'Demo catalog entry. Please update pack size, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/biscuit-parleg.svg',
    isFeatured: true,
    isBestSeller: true,
    tags: ['biscuit', 'glucose', 'classic'],
  },
  {
    name: 'Chips',
    sku: 'FM-SNK-001',
    brand: '',
    categoryName: 'Chips & Snacks',
    description: 'Demo catalog entry. Please update flavour, pack size, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/chips.svg',
    isFeatured: true,
    isBestSeller: false,
    tags: ['chips', 'snacks', 'crunchy'],
  },
  {
    name: 'Kurkure',
    sku: 'FM-SNK-002',
    brand: 'PepsiCo',
    categoryName: 'Chips & Snacks',
    description: 'Demo catalog entry. Please update flavour, pack size, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/kurkure.svg',
    isFeatured: false,
    isBestSeller: true,
    tags: ['snacks', 'masala', 'crunchy'],
  },
  {
    name: 'Chocolate',
    sku: 'FM-CHO-001',
    brand: '',
    categoryName: 'Chocolates',
    description: 'Demo catalog entry. Please update brand, variant, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/chocolate.svg',
    isFeatured: true,
    isBestSeller: false,
    tags: ['chocolate', 'sweet', 'treat'],
  },
  {
    name: 'Toffee',
    sku: 'FM-TOF-001',
    brand: '',
    categoryName: 'Toffee',
    description: 'Demo catalog entry. Please update brand, pack details, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/toffee.svg',
    isFeatured: false,
    isBestSeller: false,
    tags: ['toffee', 'candy', 'sweet'],
  },
  {
    name: 'Namkeen',
    sku: 'FM-NMK-001',
    brand: 'Savariya Kirana',
    categoryName: 'Namkeen & Bhujia',
    description: 'Demo catalog entry. Please update variant, weight, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/namkeen.svg',
    isFeatured: true,
    isBestSeller: true,
    tags: ['namkeen', 'ratlam', 'mixture'],
  },
  {
    name: 'Bhujia',
    sku: 'FM-NMK-002',
    brand: '',
    categoryName: 'Namkeen & Bhujia',
    description: 'Demo catalog entry. Please update brand, weight, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/bhujia.svg',
    isFeatured: false,
    isBestSeller: true,
    tags: ['bhujia', 'sev', 'namkeen'],
  },
  {
    name: 'Papad',
    sku: 'FM-PAP-001',
    brand: '',
    categoryName: 'Papad',
    description: 'Demo catalog entry. Please update brand, pack weight, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/papad.svg',
    isFeatured: false,
    isBestSeller: false,
    tags: ['papad', 'traditional', 'crispy'],
  },
  {
    name: 'Maggi',
    sku: 'FM-INS-001',
    brand: 'Nestle',
    categoryName: 'Instant Food',
    description: 'Demo catalog entry. Please update pack size, MRP, selling price, and stock in the Admin Panel.',
    image: '/images/products/maggi.svg',
    isFeatured: true,
    isBestSeller: true,
    tags: ['maggi', 'noodles', 'instant'],
  },
];

const seedData = async () => {
  await connectDB();

  // Ensure default store settings exist
  await StoreSettings.findOneAndUpdate(
    { storeKey: 'default' },
    {
      $setOnInsert: {
        storeKey: 'default',
        storeName: 'Savariya Kirana Store',
        brandName: 'Fresh Mart',
        tagline: 'Your Daily Needs, Delivered Fresh!',
        phone: '6264589290',
        whatsappNumber: '6264589290',
        address: 'Ratlam, Madhya Pradesh, India',
        city: 'Ratlam',
        state: 'Madhya Pradesh',
        pinCode: '457001',
        openingHours: 'Mon - Sun: 8:00 AM – 9:30 PM',
        deliveryCharge: 0,
        minOrderValue: 0,
        freeDeliveryThreshold: 0,
        upiEnabled: false,
      },
    },
    { upsert: true, new: true }
  );
  console.log('Store settings ensured.');

  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: slugify(cat.name) },
      {
        $setOnInsert: {
          name: cat.name,
          slug: slugify(cat.name),
          description: cat.description,
          image: cat.image,
          sortOrder: cat.sortOrder,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.name, doc._id);
  }
  console.log(`Ensured ${CATEGORIES.length} categories.`);

  let createdCount = 0;
  for (const item of SAMPLE_PRODUCTS) {
    const catId = categoryMap.get(item.categoryName);
    if (!catId) continue;

    const existing = await Product.findOne({ sku: item.sku });
    if (existing) continue;

    await Product.create({
      name: item.name,
      slug: slugify(item.name),
      sku: item.sku,
      brand: item.brand,
      category: catId,
      description: item.description,
      unit: '',
      images: [{ url: item.image, alt: `${item.name} (demo placeholder)` }],
      mrp: 0,
      sellingPrice: 0,
      stockQuantity: 0,
      minStockAlert: 5,
      isFeatured: item.isFeatured,
      isBestSeller: item.isBestSeller,
      isActive: true,
      isDemoData: true,
      priceConfigured: false,
      tags: item.tags,
    });
    createdCount += 1;
  }

  console.log(
    `Sample products seeded: ${createdCount} created (marked as demo data with unconfigured price/stock).`
  );

  await mongoose.disconnect();
};

seedData().catch((err) => {
  console.error('Data seed failed:', err.message);
  process.exit(1);
});
