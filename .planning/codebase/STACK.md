# Technology Stack

**Analysis Date:** 2026-12-28

## Languages

**Primary:**
- JavaScript (ES Modules in client, CommonJS in server) - Used across all frontend (`client/src/`) and backend (`server/`) source files
- HTML5 / CSS3 - Entry document (`client/index.html`) and styling (`client/src/styles/`)

**Secondary:**
- None (no TypeScript configuration detected; `tsconfig.json` not present)

## Runtime

**Environment:**
- Node.js `v24.16.0` (observed in workspace runtime)
- Browser (ES2020+ module target via Vite)

**Package Manager:**
- npm `11.13.0`
- Lockfile: present at root (`package-lock.json`), client (`client/package-lock.json`), and server (`server/package-lock.json`)

## Frameworks

**Core:**
- React `^18.3.1` (`client/package.json`) - Frontend UI library with `react-dom` `^18.3.1`
- Express `^4.21.2` (`server/package.json`) - Backend REST API server (`server/server.js`)

**Routing & Visualization:**
- React Router DOM `^6.28.1` (`client/package.json`) - Client-side routing
- Recharts `^2.15.0` (`client/package.json`) - Admin dashboard charts and analytics

**Testing:**
- Not detected (no Jest, Vitest, or Playwright test runner configured in `package.json` files)

**Build/Dev:**
- Vite `^6.0.7` with `@vitejs/plugin-react` `^4.3.4` (`client/package.json`, `client/vite.config.js`) - Frontend dev server (port `5173`) and production bundler (output to `client/dist`)
- `concurrently` `^9.1.2` (`package.json`) - Runs server and client dev processes concurrently from root
- `node --watch server.js` (`server/package.json`) - Native Node.js file-watching dev server (port `5000`)

## Key Dependencies

**Frontend (`client/package.json`):**
- `axios` `^1.7.9` - HTTP client for REST API requests (`client/src/services/api.js`)
- `lucide-react` `^0.468.0` - Icon library across storefront and admin UI
- `react-hot-toast` `^2.4.1` - Toast notifications

**Backend (`server/package.json`):**
- `mongoose` `^8.9.5` - MongoDB ODM (`server/config/db.js`, `server/models/`)
- `jsonwebtoken` `^9.0.2` - Admin JWT signing and verification (`server/middleware/authMiddleware.js`)
- `bcryptjs` `^2.4.3` - Password hashing for admin accounts
- `multer` `^1.4.5-lts.1` - Multipart file upload handling with `memoryStorage()` (`server/middleware/uploadMiddleware.js`)
- `cloudinary` `^2.5.1` - Optional cloud image upload SDK (`server/config/cloudinary.js`)
- `helmet` `^8.0.0` - Security HTTP headers (`crossOriginResourcePolicy: 'cross-origin'`)
- `cors` `^2.8.5` - Cross-origin resource sharing with `credentials: true`
- `express-rate-limit` `^7.5.0` - Global `/api` rate limiting (500 requests per 15-minute window)
- `compression` `^1.7.5` - Response gzip compression
- `cookie-parser` `^1.4.7` - Parses `fm_token` HTTP-only cookies
- `morgan` `^1.10.0` - HTTP request logging (`dev` in development, `combined` in production)
- `dotenv` `^16.4.7` - Loads `.env` environment variables

## Scripts

**Root (`package.json`):**
- `npm run install:all` - Installs dependencies for root, `server/`, and `client/`
- `npm run dev` - Runs `server` and `client` concurrently via `concurrently`
- `npm run server` / `npm run client` - Starts backend or frontend individually
- `npm run build` - Builds frontend production bundle (`client/dist`)
- `npm start` - Starts production Express server (`server/server.js`)
- `npm run seed:admin` / `npm run seed:data` - Runs database seed scripts in `server/scripts/`

**Client (`client/package.json`):**
- `npm run dev` (`vite`), `npm run build` (`vite build`), `npm run preview` (`vite preview`)

**Server (`server/package.json`):**
- `npm start` (`node server.js`), `npm run dev` (`node --watch server.js`), `npm run seed:admin` (`node scripts/seedAdmin.js`), `npm run seed:data` (`node scripts/seedData.js`)

## Configuration

**Environment:**
- `client/.env` (present; template at `client/.env.example`) - Configures `VITE_API_URL` (default `/api`) and `VITE_ASSET_BASE_URL`
- `server/.env` (present; template at `server/.env.example`) - Configures `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `COOKIE_SECURE`, `STORE_WHATSAPP_NUMBER`, optional `CLOUDINARY_*`, and `ADMIN_SEED_*`

**Build:**
- `client/vite.config.js` - Configures `@vitejs/plugin-react`, dev server on port `5173`, proxy rules for `/api` and `/uploads` to `http://localhost:5000`, and `build.outDir: 'dist'` with `sourcemap: false` and `chunkSizeWarningLimit: 1000`

## Platform Requirements

**Development:**
- Node.js (with `--watch` support), npm, and a running MongoDB instance (or fallback to client-side offline catalog when API is unavailable)

**Production:**
- Node.js runtime hosting Express (`server/server.js`) with MongoDB connection (`MONGO_URI`), optional Cloudinary credentials for persistent image storage, and static serving/hosting for `client/dist`

---

*Stack analysis: 2026-12-28*
