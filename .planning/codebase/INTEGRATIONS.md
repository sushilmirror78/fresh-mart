# External Integrations

**Analysis Date:** 2026-12-28

## APIs & External Services

**Messaging / Order Confirmation:**
- WhatsApp Deep Links (`https://wa.me/...`) - Client and server generate `wa.me` click-to-chat URLs pre-filled with order summaries or general inquiries (no WhatsApp Business API webhook/SDK; user-initiated redirect)
  - Server order formatter: `generateWhatsAppUrl` and `buildWhatsAppOrderMessage` in `server/services/whatsappService.js`
  - Client general inquiry builder & clipboard helper: `buildGeneralWhatsAppUrl` and `copyTextToClipboard` in `client/src/utils/whatsapp.js`
  - Target number: `storeSettings.whatsappNumber`, `process.env.STORE_WHATSAPP_NUMBER`, or default `'6264589290'` (prefixed with country code `91`)

**Typography / Fonts:**
- Google Fonts (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`) - Loads `Inter` and `Plus Jakarta Sans` in `client/index.html`

**REST API Client & Dev Proxy:**
- Axios client (`client/src/services/api.js`) - Base URL `import.meta.env.VITE_API_URL || '/api'`, `withCredentials: true`, `timeout: 20000` ms, attaches `Authorization: Bearer <token>` from `sessionStorage.getItem('fm_admin_token')`, and normalizes error responses
- Vite Dev Proxy (`client/vite.config.js`) - Proxies `/api` and `/uploads` requests from `http://localhost:5173` to `http://localhost:5000` with `changeOrigin: true`
- Backend API routes (`server/server.js`): `/api/health`, `/api/auth`, `/api/products`, `/api/categories`, `/api/orders`, `/api/customers`, `/api/dashboard`, `/api/settings`, `/api/coupons`, `/api/inventory`

## Data Storage

**Databases:**
- MongoDB via Mongoose `^8.9.5` (`server/config/db.js`)
  - Connection: `process.env.MONGO_URI` (example: `mongodb://127.0.0.1:27017/fresh_mart`)
  - Configuration: `mongoose.set('strictQuery', true)` and `autoIndex: process.env.NODE_ENV !== 'production'`
  - Transaction detection: `supportsTransactions()` checks whether MongoDB topology is `ReplicaSetWithPrimary` or `Sharded`

**File Storage:**
- Cloudinary (`cloudinary` `^2.5.1`, `server/config/cloudinary.js`) - Optional cloud image storage used when `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are all set; streams buffers via `uploadBufferToCloudinary` with `folder: 'fresh-mart'` and `transformation: [{ quality: 'auto', fetch_format: 'auto' }]`
- Local Disk Fallback (`server/middleware/uploadMiddleware.js`) - When Cloudinary is not configured, `persistUploadedFile` writes `multer.memoryStorage()` buffers (max 5 MB, up to 6 files, JPEG/PNG/WebP/GIF) to `server/uploads/` and serves them at `/uploads` via `express.static`

**Client-Side Persistence (`localStorage` & `sessionStorage`):**
- `localStorage` keys:
  - `fresh_mart_cart_v1` (`client/src/context/CartContext.jsx`) - Shopping cart items
  - `fresh_mart_coupon_v1` (`client/src/context/CartContext.jsx`) - Applied coupon state
  - `fresh_mart_wishlist_v1` (`client/src/context/WishlistContext.jsx`) - Saved wishlist products
  - `fresh_mart_location_v1` (`client/src/context/StoreContext.jsx`) - Selected delivery location
  - `fresh_mart_account_v1` (`client/src/context/StoreContext.jsx`) - Customer account profile state
  - `fresh_mart_newsletter_email` (`client/src/components/home/NewsletterSection.jsx`) - Newsletter subscription email
- `sessionStorage` key:
  - `fm_admin_token` (`client/src/services/authService.js`, `client/src/services/api.js`) - Admin JWT bearer token

**Offline Catalog Fallback:**
- Static client-side fallback dataset (`client/src/data/catalog.js`) exporting `FALLBACK_CATEGORIES`, `FALLBACK_PRODUCTS`, `FALLBACK_COUPONS`, `TESTIMONIALS`, and `DELIVERY_LOCATIONS`
- Used automatically on network error, timeout (`2500` ms), or empty API response in `client/src/services/productService.js`, `client/src/services/categoryService.js`, and `client/src/services/couponService.js`

**Caching:**
- None (no Redis or server-side cache service configured)

## Authentication & Identity

**Auth Provider:**
- Custom JWT + HTTP-only cookie authentication (`server/middleware/authMiddleware.js`, `server/routes/authRoutes.js`)
  - `protectAdmin` extracts token from `req.cookies.fm_token` or `Authorization: Bearer <token>`, verifies with `process.env.JWT_SECRET`, and loads the `Admin` document (`isActive` check)
  - `authorizeRoles(...roles)` enforces role-based access control

## Monitoring & Observability

**Error Tracking:**
- None (centralized Express error middleware in `server/middleware/errorMiddleware.js`)

**Logs:**
- `morgan` HTTP request logger (`dev` in development, `combined` in production, skipped when `NODE_ENV === 'test'`) and `console.log`/`console.error` in `server/server.js` and `server/config/db.js`

## CI/CD & Deployment

**Hosting:**
- Self-hosted / Node.js + MongoDB deployment (`npm run build` for `client/dist`, `npm start` for `server/server.js`); `app.set('trust proxy', 1)` enabled when `NODE_ENV === 'production'`

**CI Pipeline:**
- None detected (no `.github/workflows/` or CI config present)

## Environment Configuration

**Required env vars (`server/.env.example` & `client/.env.example`):**
- Server: `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `COOKIE_SECURE`, `STORE_WHATSAPP_NUMBER`
- Server optional/seed: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `ADMIN_SEED_NAME`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`
- Client: `VITE_API_URL`, `VITE_ASSET_BASE_URL`

**Secrets location:**
- `server/.env` and `client/.env` (gitignored, not committed)

## Webhooks & Callbacks

**Incoming:**
- None

**Outgoing:**
- None (WhatsApp integration uses client-side `wa.me` deep links rather than outbound server webhooks)

---

*Integration audit: 2026-12-28*
