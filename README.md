# Haat

A warm, editorial storefront for thoughtful finds — React + Vite + Tailwind on
the front, Express + MongoDB + Redis on the back.

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, Lenis smooth scroll
- **Backend:** Express 5, Mongoose, Redis cache, JWT auth in httpOnly cookies
- **Database:** MongoDB Atlas (free tier) · **Cache:** Upstash Redis (free tier)

## What's inside

- Home, shop, cart, and full product detail pages (`#/product/:id`)
- Login, signup, forgot-password, and reset-password flows
- Password reset link in development is printed to the server console and shown
  in the UI (no SMTP needed)
- Products served from MongoDB with Redis cache-aside caching; the storefront
  falls back to the local catalog if the API is offline
- Cart and favorites persist in `localStorage`
- Dark / light theme with a theme-aware typewriter headline

## Quick start

### 1. Create the free databases

**MongoDB Atlas** → create a free **M0** cluster, add a database user, allow your
IP (or `0.0.0.0/0` for local dev), then copy the `mongodb+srv://...` string and
add `/haat` before the `?`.

**Upstash Redis** → create a free Redis database and copy the `rediss://...` URL.

### 2. Configure the API

```powershell
cd C:\Users\acer\Desktop\Haat\server
Copy-Item .env.example .env
```

Edit `server/.env`:

```env
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/haat?retryWrites=true&w=majority
REDIS_URL=rediss://default:PASSWORD@your-endpoint.upstash.io:6379
JWT_SECRET=<long random string>
CLIENT_URL=http://localhost:5173
```

Generate a secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Install, seed, run

```powershell
cd C:\Users\acer\Desktop\Haat\server
npm install
npm run seed
npm run dev
```

The API runs at <http://localhost:5000> by default (change `PORT` in
`server/.env` if that port is taken). Health check:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

### 4. Run the frontend (second terminal)

```powershell
cd C:\Users\acer\Desktop\Haat
npm install
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` to the API, so cookies work
same-origin.

If the API is not on port 5000 (or the frontend can't use 5173), create
`.env.local` in the project root to point Vite at the right API:

```env
VITE_API_TARGET=http://localhost:5050
```

Then run the frontend on another port, e.g.
`npm run dev -- --port 5174 --strictPort`, and add that origin to `CLIENT_URL`
in `server/.env` (`CLIENT_URL=http://localhost:5173,http://localhost:5174`).

Convenience scripts from the project root:

```powershell
npm run server:install   # install API dependencies
npm run seed             # seed products into MongoDB
npm run server           # start the API
```

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/health` | Service check |
| POST | `/api/auth/signup` | `{ name, email, password }` |
| POST | `/api/auth/login` | `{ email, password, remember }` |
| POST | `/api/auth/logout` | Clears the cookie |
| GET | `/api/auth/me` | Current user |
| PATCH | `/api/auth/me` | `{ name }` |
| POST | `/api/auth/change-password` | `{ currentPassword, newPassword }` |
| POST | `/api/auth/forgot-password` | `{ email }` → dev reset link |
| POST | `/api/auth/reset-password` | `{ token, password }` |
| GET | `/api/products` | `search`, `category`, `sort`, `page`, `limit` |
| GET | `/api/products/:idOrSlug` | Product detail |
| GET | `/api/products/:idOrSlug/related` | Up to 4 related products |

Full backend notes: [`server/README.md`](server/README.md).

## Project structure

```
src/
  components/     storefront UI (Header, Hero, ProductCard, CartPage, ...)
  context/        AuthProvider + useAuth
  hooks/          useProducts (API with local fallback)
  lib/api.js      fetch wrapper
  pages/          ProductPage + auth pages
server/
  src/            Express app, models, routes, middleware, db clients
  scripts/        export-products.mjs, seed.js
  src/seed/       products.json (generated from the frontend catalog)
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Frontend dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run server` | API with `node --watch` |
| `npm run seed` | Upsert the catalog into MongoDB and flush caches |
