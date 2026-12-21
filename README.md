# Haat

A bright market-stall storefront for thoughtful finds — React + Vite + Tailwind on
the front, Express + MySQL on the back.

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, Lenis smooth scroll
- **Backend:** Express 5, mysql2, optional Redis cache, JWT auth in httpOnly cookies
- **Database:** MySQL 8 · **Cache:** Redis (optional, set `REDIS_URL`)

## What's inside

- Home, shop, cart, and full product detail pages (`#/product/:id`)
- Login, signup, one-time codes by email or SMS, and password reset
- Password reset links sent by email
- Products served from MySQL; the storefront
  falls back to the local catalog if the API is offline
- Cart and favorites persist in `localStorage`
- Dark / light theme with a theme-aware typewriter headline

## Quick start

### 1. Create the MySQL user

Open **MySQL Workbench**, connect as `root`, and run this once. Replace
`YOUR_PASSWORD` with a password you choose:

```sql
CREATE USER 'haat'@'localhost' IDENTIFIED BY 'YOUR_PASSWORD';
GRANT ALL PRIVILEGES ON haat.* TO 'haat'@'localhost';
```

The app logs in as this user, so it can only reach the `haat` database.

### 2. Configure the API

```powershell
cd C:\Users\acer\Desktop\Haat\server
Copy-Item .env.example .env
```

Edit `server/.env`:

```env
MYSQL_USER=haat
MYSQL_PASSWORD=YOUR_PASSWORD
SMTP_USER=you@gmail.com
SMTP_PASS=your-app-password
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
npm run seed             # create the MySQL tables and products
npm run server           # start the API
```

## Real email and SMS codes, free

Both are off until you add your own credentials to `server/.env`. Codes are only
ever delivered by email or SMS: never shown in the app, returned by the API, or
logged. Without email set up, signup is refused instead.

**Email (Gmail, about 500 a day):** turn on 2-Step Verification, create an
[App Password](https://myaccount.google.com/apppasswords), then set `SMTP_USER`
and `SMTP_PASS`. Test it from the `server` folder:

```powershell
npm run test:email -- you@gmail.com
```

**Mobile (your own Android phone):** install
[SMS Gateway for Android](https://sms-gate.app), turn on **Cloud Server**, tap
**Start Service**, then set `SMS_PROVIDER=android`, `SMS_GATEWAY_USER` and
`SMS_GATEWAY_PASS`. Texts go out from that phone's SIM, so it must stay online and
your SIM plan's SMS limit applies. Test it:

```powershell
npm run test:sms -- 9876543210
```

Codes last 10 minutes, work once, allow 5 tries and 5 sends, and have a 30 second
resend wait. Numbers without a country code are treated as Indian (`+91`); change
that with `DEFAULT_COUNTRY_CODE`.

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/health` | Service check |
| POST | `/api/auth/signup` | `{ name, email, phone?, verifyChannel?, password }` → sends a code |
| POST | `/api/auth/otp/send` | `{ channel: "email" or "phone", target }` |
| POST | `/api/auth/otp/verify` | `{ channel, target, code }` → signs in |
| GET | `/api/auth/smtp-status` | Which channels are configured |
| POST | `/api/auth/login` | `{ email, password, remember }` |
| POST | `/api/auth/logout` | Clears the cookie |
| GET | `/api/auth/me` | Current user |
| PATCH | `/api/auth/me` | `{ name }` |
| POST | `/api/auth/change-password` | `{ currentPassword, newPassword }` |
| POST | `/api/auth/forgot-password` | `{ email }` → emails a reset link |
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
| `npm run seed` | Create the MySQL database, tables and products |
