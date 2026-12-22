# Coorg To Door — Final Production Audit & Launch Readiness Report

**Date**: 2026-12-21  
**Project Directory**: `D:\projects\coorg-to-door`  
**Stack**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Prisma ORM (SQLite local dev + PostgreSQL production)  
**Deployment Status**: Ready for Vercel preview deployment (NOT deployed publicly; awaiting approval)

---

## 1. Issues Discovered & Fixes Implemented

| Severity | Issue | Fix Applied | File(s) |
|---|---|---|---|
| **High** | Razorpay verification accepted magic string `"TEST_MODE_VERIFIED"` and allowed simulation outside local dev | Removed magic string backdoor; enforced `crypto.timingSafeEqual` on all HMAC comparisons; blocked payment simulation when `VERCEL_ENV === "production"` | `src/lib/razorpay.ts` |
| **High** | Concurrent `/api/payments/razorpay/verify` calls could double-deduct stock | Added atomic conditional `order.updateMany({ where: { id, paymentStatus: { not: "PAID" } } })` inside `prisma.$transaction` before deducting stock | `src/app/api/payments/razorpay/verify/route.ts` |
| **High** | Delayed `payment.failed` Razorpay webhook could overwrite an already `PAID` order | Guarded `payment.failed` and `payment.captured` transitions with `status: { not: "PAID" }` | `src/app/api/payments/razorpay/webhook/route.ts` |
| **Medium** | Public order tracking (`/api/orders/[orderNumber]`) returned unmasked email, phone, and street address to unauthenticated callers | Masked name, email, phone, and hid street address unless requester is the owning authenticated user or an `ADMIN`/`SUPER_ADMIN` | `src/app/api/orders/[orderNumber]/route.ts` |
| **Medium** | Missing rate limiting on auth & public submission endpoints | Added reusable sliding-window rate limiter returning HTTP `429` + `Retry-After` on `/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password`, `/api/contact`, `/api/newsletter` | `src/lib/rate-limit.ts` + routes |
| **Medium** | Local `/public/uploads` storage is ephemeral on Vercel serverless | Added signed **Cloudinary** persistent cloud upload support with magic-byte content validation, MIME allowlist, 5MB limit, and explicit error if called on Vercel without Cloudinary keys | `src/app/api/admin/upload/route.ts` |
| **Medium** | Session cookie `secure` flag needed explicit Vercel HTTPS enforcement | Set `secure: process.env.VERCEL === "1" \|\| NEXT_PUBLIC_APP_URL.startsWith("https://")` with `httpOnly: true`, `sameSite: "lax"` | `src/lib/auth.ts` |
| **Medium** | Missing `robots.txt`, dynamic `sitemap.xml`, Open Graph/Twitter tags, and Product structured data | Added `/robots.txt`, dynamic DB-driven `/sitemap.xml`, Open Graph & Twitter metadata, and Schema.org `Product` JSON-LD on product detail pages | `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/layout.tsx`, `src/app/products/[slug]/page.tsx` |
| **Low** | Missing HSTS header and `X-Powered-By` exposure | Added `Strict-Transport-Security` + `X-XSS-Protection` in `vercel.json` and `poweredByHeader: false` in `next.config.mjs` | `vercel.json`, `next.config.mjs` |

---

## 2. Database & Prisma Schema Verification

- **`prisma/schema.prisma` (SQLite)**: `prisma validate` → **VALID**
- **`prisma/schema.postgresql.prisma` (PostgreSQL / Supabase / Neon)**: `prisma validate` (with `postgresql://` URL) → **VALID**
- Timestamped local backup preserved: `prisma/dev.db.backup.20261221_184237`
- No existing customer, order, product, or category records were deleted or modified.

---

## 3. Executed Verification Results

### A. Production Build
- `npm.cmd run build` → **PASS** (0 TypeScript errors, 0 lint errors, `/robots.txt` + `/sitemap.xml` + all dynamic pages/APIs compiled cleanly)

### B. Security, RBAC, PII & SEO Suite (`next start -p 3097`) — 10 / 10 Passed

| Check | Result | Detail |
|---|---|---|
| `SEO_ROBOTS` | PASS | Exposes `Sitemap:` and disallows `/admin`, `/api/`, `/cart`, `/checkout`, `/profile`, `/orders` |
| `SEO_SITEMAP` | PASS | Dynamic DB URLs for products & categories present |
| `SEO_OPENGRAPH` | PASS | `og:title` and `twitter:card` tags rendered on `/` |
| `SEO_JSONLD` | PASS | Schema.org `Product` JSON-LD rendered on PDP |
| `SEC_NO_POWERED_BY` | PASS | `X-Powered-By` header removed |
| `SEC_ADMIN_GUARD` | PASS | Unauthenticated `/api/admin/products` → HTTP `401` |
| `SEC_RBAC_CUSTOMER_DENIED` | PASS | Customer accessing `/api/admin/overview` → HTTP `403` |
| `SEC_ORDER_PII_MASKED` | PASS | Public tracking masks email/phone & hides `line1` |
| `SEC_NO_MAGIC_BYPASS` | PASS | `TEST_MODE_VERIFIED` rejected → HTTP `400` |
| `SEC_RATE_LIMIT_429` | PASS | `/api/auth/forgot-password` throttled → HTTP `429` |

### C. Prior Admin → Storefront Sync Suite (`next start -p 3098`) — 10 / 10 Passed
- Category create/edit/image sync on `/`, product create/edit/price/stock/variant sync on PDP, category delete blocked (`409`) when linked, atomic **Reassign & Delete**, banner activate/deactivate sync, and `announcement_text` settings sync all verified against rendered HTML.

---

## 4. Remaining Configuration Requirements Before Live Launch

Before pointing production traffic to the new app, configure these **Environment Variables** in Vercel:

1. **Database (PostgreSQL — Supabase or Neon)**:
   - `DATABASE_URL="postgresql://..."`
   - Copy `prisma/schema.postgresql.prisma` → `prisma/schema.prisma` (or run `npx prisma db push --schema=prisma/schema.postgresql.prisma` during release).
2. **Auth & URL**:
   - `AUTH_SECRET` (strong random 32+ char string)
   - `NEXT_PUBLIC_APP_URL` (your production HTTPS domain)
3. **Razorpay (Test Mode First, then Live)**:
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET` (server-only)
   - `RAZORPAY_WEBHOOK_SECRET`
   - Set webhook URL in Razorpay Dashboard → `https://<your-domain>/api/payments/razorpay/webhook`
4. **Persistent Cloud Image Storage (Cloudinary)**:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
5. **Email / WhatsApp Notifications (Optional)**:
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`
   - `WHATSAPP_API_URL`, `WHATSAPP_API_TOKEN`, `WHATSAPP_FROM_NUMBER`
6. **Admin Credentials**:
   - Change the seeded `admin@coorgtodoor.in` password immediately after first login in production.
   - Do **not** run `npm run db:seed` on top of an existing production database with real customer orders.

---

## 5. Recommended Deployment Steps (Vercel Preview First)

1. Push `D:\projects\coorg-to-door` to a private GitHub repository (`.env` and `prisma/*.db` are already ignored by `.gitignore`).
2. Import the repository in Vercel as a **new preview project** first (do not overwrite the live site until approved).
3. Add the production environment variables above in Vercel Project Settings.
4. Switch `prisma/schema.prisma` to PostgreSQL and run `npx prisma db push` against your Supabase/Neon DB.
5. Verify checkout with Razorpay **test mode** keys, image upload via Cloudinary, and `/admin` workflows on the preview URL before promoting to production.
