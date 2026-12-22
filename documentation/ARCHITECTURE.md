# Coorg To Door — Multi-App Architecture

The project is separated into **3 independent deployable Next.js 15 applications** sharing **1 backend API**, **1 database**, and **1 shared types/utils package**. The original monolithic application at root remains untouched as a safe fallback.

```
D:\projects\coorg-to-door\
├── backend/         # Shared Backend API Service (http://localhost:3002 | https://api.coorgtodoor.in)
├── storefront/      # Customer Storefront App (http://localhost:3000 | https://coorgtodoor.in)
├── admin/           # Independent Admin Dashboard (http://localhost:3001 | https://admin.coorgtodoor.in)
├── shared/          # Shared TypeScript types, formatting & status helpers
├── database/        # Single source of truth Prisma schemas (SQLite + PostgreSQL), seed & backups
└── documentation/   # Architecture, migration, deployment & testing docs
```

## Request & Data Flow

1. **Neither `storefront/` nor `admin/` connects to Prisma or the database directly.**
2. Both `storefront/` and `admin/` proxy `/api/:path*` and `/uploads/:path*` server-side to `BACKEND_API_URL` via Next.js `rewrites()` (`next.config.mjs`).
3. Server Components in `storefront/` fetch live data from `backend/` using `fetchBackend(..., { cache: "no-store" })`.
4. All database writes, authentication, RBAC checks, Razorpay HMAC signature verification, Cloudinary uploads, and rate limiting execute strictly inside `backend/`.
5. **Cross-subdomain auth**: In production, set `COOKIE_DOMAIN=.coorgtodoor.in` in `backend/`. Locally on `localhost`, cookies are host-only and proxied cleanly per app.
6. **CORS**: `backend/src/middleware.ts` enforces an explicit origin allowlist (`localhost:3000`, `localhost:3001`, `coorgtodoor.in`, `admin.coorgtodoor.in`, plus `ALLOWED_ORIGINS`).

## Security Boundaries
- `storefront/` has **no** `/admin` page, **no** `AdminDashboardClient`, and **no** database/Razorpay secret environment variables.
- `admin/` has **no** customer checkout/cart UI, sets `X-Robots-Tag: noindex, nofollow`, and rejects non-`ADMIN`/`SUPER_ADMIN` logins at both the UI gate and every backend `/api/admin/*` route.
- `backend/` enforces `401` (unauthenticated) and `403` (customer calling admin route) server-side on every admin endpoint.
