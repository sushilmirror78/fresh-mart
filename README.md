# Fresh Mart — Grocery E-Commerce Website

Full-stack, production-ready grocery e-commerce storefront and admin management platform built for **Savariya Kirana Store** (`Fresh Mart`), **Ratlam, Madhya Pradesh, India (PIN: 457001)**.

> **Tagline:** Your Daily Needs, Delivered Fresh!  
> **Phone / WhatsApp:** 6264589290

---

## Tech Stack

- **Frontend:** React.js (Vite), JavaScript, React Router DOM, HTML5, CSS3, Axios, React Hot Toast, Lucide React, Recharts
- **Backend:** Node.js, Express.js (REST APIs, MVC architecture)
- **Database:** MongoDB with Mongoose
- **Security & Utilities:** JWT (HTTP-only cookies + Bearer header), bcryptjs, Multer, Cloudinary (optional with local disk fallback), Helmet, CORS, Express Rate Limit, custom NoSQL query sanitization

---

## Project Structure

```text
fresh-mart/
├── client/                     # React + Vite frontend
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── logo.png
│   │   └── images/
│   │       ├── banners/        # Hero banner artwork
│   │       ├── categories/     # Category SVG illustrations
│   │       └── products/       # Product placeholder SVGs
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Header, Footer, Loader, Pagination, SearchBar, ProtectedRoute, ProductQuickView
│   │   │   ├── home/           # HeroBanner, Categories, FeaturedProducts, BestSellers, Offers
│   │   │   ├── products/       # ProductCard, ProductGrid, ProductFilter, ProductDetails
│   │   │   └── admin/          # AdminLayout, AdminSidebar, AdminHeader, StatsCard, DataTable
│   │   ├── pages/              # Storefront pages (Home, Shop, ProductDetails, Categories, Cart, Checkout, OrderSuccess, MyOrders, About, Contact, PrivacyPolicy, TermsConditions, NotFound)
│   │   │   └── admin/          # Protected admin panel pages (AdminLogin, Dashboard, Products, AddProduct, EditProduct, Categories, Orders, OrderDetails, Customers, Inventory, Coupons, Settings)
│   │   ├── context/            # AuthContext, CartContext, StoreContext
│   │   ├── hooks/              # useAuth, useCart, useFetch, useDebounce
│   │   ├── services/           # api, auth, product, category, order, coupon, customer, dashboard, inventory, settings
│   │   ├── utils/              # formatPrice, validators, constants, whatsapp
│   │   ├── routes/             # AppRoutes.jsx
│   │   ├── styles/             # global.css, responsive.css, admin.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
├── server/                     # Node.js + Express + MongoDB backend
│   ├── config/                 # db.js, cloudinary.js
│   ├── controllers/            # Auth, Product, Category, Order, Customer, Dashboard, Coupon, Inventory, Settings
│   ├── models/                 # Admin, Product, Category, Order, Customer, Coupon, StoreSettings, InventoryLog
│   ├── routes/                 # REST route modules
│   ├── middleware/             # authMiddleware, errorMiddleware, uploadMiddleware, validateMiddleware
│   ├── services/               # orderService, whatsappService, invoiceService
│   ├── utils/                  # generateToken, generateOrderId, responseHandler, sanitize
│   ├── scripts/                # seedAdmin.js, seedData.js
│   ├── uploads/                # Local image upload fallback
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── .gitignore
├── README.md
└── package.json
```

---

## Setup Instructions

### 1. Prerequisites

- **Node.js** v18+ (tested on v24.16.0)
- **npm** v9+
- **MongoDB** v6+ running locally (`mongodb://127.0.0.1:27017/fresh_mart`) or a MongoDB Atlas connection string

### 2. Install Dependencies

From the `fresh-mart/` directory:

```bash
npm run install:all
```

### 3. Environment Configuration

Copy the example environment files (already initialized for local development):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/fresh_mart
JWT_SECRET=<replace_with_strong_random_secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
COOKIE_SECURE=false
STORE_WHATSAPP_NUMBER=916264589290

# Optional Cloudinary (leave empty to save uploads locally under server/uploads/)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Admin initialization credentials
ADMIN_SEED_NAME=Savariya Kirana Admin
ADMIN_SEED_EMAIL=admin@yourstore.com
ADMIN_SEED_PASSWORD=<strong_password_min_8_chars>
```

> **Security Note:** Never commit real credentials or `.env` files to version control. Set `COOKIE_SECURE=true` in HTTPS production environments.

### 4. Seed Database & Initialize Admin Account

Ensure MongoDB is running, then run:

```bash
npm run seed:admin
npm run seed:data
```

- `seed:admin` creates or updates the superadmin account using `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` from `server/.env`. There is **no public admin registration page**.
- `seed:data` creates default store settings, the 7 grocery categories (`Biscuits`, `Chips & Snacks`, `Chocolates`, `Toffee`, `Namkeen & Bhujia`, `Papad`, `Instant Food`), and 13 sample products (`50-50`, `Good Day`, `Marie Gold`, `Oreo`, `Parle-G`, `Chips`, `Kurkure`, `Chocolate`, `Toffee`, `Namkeen`, `Bhujia`, `Papad`, `Maggi`).
- **Important Pricing Policy:** Sample products are seeded with `mrp: 0`, `sellingPrice: 0`, `stockQuantity: 0`, `isDemoData: true`, and `priceConfigured: false`. No invented prices or stock quantities are published as real store information. Log in to `/admin/products` to enter real MRP, selling price, pack size, and stock quantities.

### 5. Run Development Servers

Start both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) together:

```bash
npm run dev
```

Or run them separately:

```bash
npm run server
npm run client
```

### 6. Production Build

```bash
npm run build
npm start
```

---

## Implemented Features

### Customer Storefront
- Announcement bar, responsive header with debounced search, mobile drawer, sticky mobile cart bar
- **Home Page:** Hero banner, Shop by Category, Featured Products, Best Sellers, Offers, Latest Products, Why Choose Fresh Mart, Store Information & Contact
- **Shop Page:** Server-side search, category filter, price range filter, availability filter, sorting, pagination (12/page), quick view modal
- **Product Details:** Image gallery, brand/SKU/unit, MRP/selling price/discount, stock badge, quantity selector, related products, WhatsApp inquiry fallback for unconfigured demo items
- **Shopping Cart:** Persistent `localStorage` cart, quantity controls, backend-validated coupon application, delivery fee & total preview
- **Checkout:** Full form validation, duplicate submission protection (`idempotencyKey`), Cash on Delivery and optional store-configured UPI (explicitly arranged directly with the store — no fake payment confirmation)
- **Order Confirmation & WhatsApp Ordering:** Saved to MongoDB before WhatsApp redirect, unique Order ID (`FM-YYMMDD-XXXXXX`), **"Confirm Order on WhatsApp"** button with formatted summary, copy-message fallback and direct phone fallback
- **My Orders:** Secure tracking requiring both Order ID and verified 10-digit customer mobile number, visual progress timeline
- **Information Pages:** About Us, Contact Us (with WhatsApp inquiry form), Privacy Policy, Terms & Conditions, 404 Not Found

### Protected Admin Panel (`/admin/login`)
- **Dashboard:** Live MongoDB KPI cards, Recharts Sales Analytics area chart (7/14/30 days), Order Status bar chart, Recent Orders, Low Stock Alerts
- **Products CRUD:** Create, edit, delete, multi-image upload (Cloudinary or local fallback), SKU/brand/pricing/stock/flags (Featured, Best Seller, Active, Demo Data)
- **Categories CRUD:** Create, edit, delete (blocked while products remain unless reassigned), image upload, sort order
- **Orders & Printable Invoice:** Search/filter orders, strict status transition workflow, stock auto-restoration on cancellation, printable tax-style invoice, direct WhatsApp customer link
- **Customers:** Aggregated customer directory with total orders, spend, and order history modal
- **Inventory:** Stock level filters (`All`, `Low`, `Out of Stock`), quick stock adjustment, complete `InventoryLog` audit trail
- **Coupons:** Percentage and fixed discounts, min order value, max discount cap, expiry date, usage limits, active toggle
- **Store Settings:** Brand/store name, contact & WhatsApp numbers, address/PIN, opening hours, delivery fee, min order value, free delivery threshold, UPI toggle & note, hero banner settings

---

## REST API Overview

| Group | Endpoints | Access |
|---|---|---|
| Auth | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Public / Admin |
| Products | `GET /api/products`, `GET /api/products/:id`, `GET /api/products/admin`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` | Public read / Admin write |
| Categories | `GET /api/categories`, `GET /api/categories/admin`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` | Public read / Admin write |
| Orders | `POST /api/orders`, `POST /api/orders/track`, `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status` | Public create & track / Admin manage |
| Customers | `GET /api/customers`, `GET /api/customers/:id` | Admin |
| Dashboard | `GET /api/dashboard/stats`, `GET /api/dashboard/sales`, `GET /api/dashboard/recent-orders` | Admin |
| Coupons | `POST /api/coupons/validate`, `GET /api/coupons`, `POST /api/coupons`, `PUT /api/coupons/:id`, `DELETE /api/coupons/:id` | Public validate / Admin CRUD |
| Inventory | `GET /api/inventory`, `PATCH /api/inventory/:productId` | Admin |
| Settings | `GET /api/settings`, `PUT /api/settings` | Public read / Admin write |

---

## External Configuration Checklist (Production)

1. Provision a managed MongoDB database (e.g., MongoDB Atlas with Replica Set enabled for multi-document transactions).
2. Configure strong unique `JWT_SECRET` and `ADMIN_SEED_PASSWORD` values in `server/.env`.
3. Optionally configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for persistent cloud image storage.
4. Set `CLIENT_URL` to your deployed frontend origin and `COOKIE_SECURE=true` behind HTTPS.
5. Enter real MRP, selling price, pack size, and stock quantities for every seeded demo product from `/admin/products`.
6. Review delivery charges, free delivery threshold, and optional UPI ID under `/admin/settings`.
