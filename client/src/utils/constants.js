export const DEFAULT_STORE = {
  storeName: 'Savariya Kirana Store',
  brandName: 'Fresh Mart',
  tagline: 'Your Daily Needs, Delivered Fresh!',
  announcementText:
    'Welcome to Fresh Mart by Savariya Kirana Store — Ratlam (MP - 457001). Quality everyday essentials!',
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
  upiId: '',
  upiNote: 'UPI payment is arranged directly with Savariya Kirana Store upon order confirmation.',
};

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const STATUS_BADGE_MAP = {
  Pending: 'badge-amber',
  Confirmed: 'badge-blue',
  Processing: 'badge-blue',
  'Out for Delivery': 'badge-green',
  Delivered: 'badge-green',
  Cancelled: 'badge-red',
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'best_selling', label: 'Best Selling' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'name_desc', label: 'Name: Z to A' },
];
