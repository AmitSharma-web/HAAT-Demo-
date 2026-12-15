# Haat API

Express 5 + MongoDB (Mongoose) + Redis + JWT auth. Products are seeded from the
frontend catalog, served with Redis cache-aside caching, and auth uses httpOnly
cookies with password reset tokens.

## 1. Create the free databases

### MongoDB Atlas

1. Sign in at <https://www.mongodb.com/cloud/atlas> and create a **free M0** cluster.
2. **Database Access** → add a database user (username + password).
3. **Network Access** → add `0.0.0.0/0` for local development.
4. **Connect** → **Drivers** → copy the `mongodb+srv://...` string.
5. Add `/haat` before the `?` so the database is named `haat`.

### Upstash Redis

1. Sign in at <https://upstash.com> and create a Redis database (free tier).
2. Copy the **Redis URL** — it starts with `rediss://`.
3. No other setup is needed; the API degrades gracefully if Redis is down.

## 2. Configure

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

## 3. Install, seed, run

```powershell
cd C:\Users\acer\Desktop\Haat\server
npm install
npm run seed
npm run dev
```

The API runs at <http://localhost:5000>. Check it:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

## 4. Run the frontend

```powershell
cd C:\Users\acer\Desktop\Haat
npm run dev
```

Vite proxies `/api` to `http://localhost:5000`, so cookies work same-origin.

## Endpoints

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

## Notes

- **Password reset**: without SMTP configured, the link is printed in the
  server console and returned as `devResetUrl` in development.
- **Caching**: list responses 60s, detail/related 300s. `npm run seed` flushes
  `products:*` and `product:*` keys.
- **Security**: bcrypt (12 rounds), httpOnly + SameSite=Lax cookie, rate limits,
  Helmet, CORS allow-list, Zod validation, token versioning (password reset
  invalidates old sessions).
- **Production**: set `NODE_ENV=production`, a strong `JWT_SECRET`, HTTPS, and
  `COOKIE_SECURE=true`; add your deployed frontend origin to `CLIENT_URL`.
