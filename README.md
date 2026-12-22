# Coorg To Door — Full-Stack E-Commerce Platform

Complete full-stack e-commerce web application for **COORG TO DOOR — WILD PRODUCTS**, built with Next.js App Router, TypeScript, Tailwind CSS, Prisma ORM, and Razorpay test-mode integration.

---

## Coding Languages Used

| Language | Purpose |
|---|---|
| **TypeScript (`.ts`, `.tsx`)** | Frontend pages, React components, backend API routes, auth/validation logic, Prisma seed script |
| **JavaScript (`.mjs`)** | Next.js & PostCSS configuration (`next.config.mjs`, `postcss.config.mjs`) |
| **CSS (`.css`)** | Global styles and Tailwind CSS utility styling (`src/app/globals.css`) |
| **Prisma Schema (`.prisma`)** | Database schema definition for SQLite (dev) and PostgreSQL (production) |
| **SQL** | Generated and managed automatically by Prisma ORM (`dev.db` locally, PostgreSQL in production) |
| **JSON (`.json`)** | Package manifest, TypeScript config, and Vercel deployment config |
| **Markdown (`.md`)** | Project documentation, testing reports, and deployment checklist |

---

## 1. Frontend

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, and **lucide-react**.

### Key Responsibilities & Features
- **Brand Design System**: Coffee brown (`#56371f`), warm gold (`#b77d37`), cream (`#faf8f4`), ink (`#28221c`), `Oswald` display font, and `DM Sans` body font.
- **Global State (`src/components/StoreProvider.tsx`)**: Syncs DB-backed shopping cart, authenticated user session, wishlist, delivery city/pincode, and toast notifications.
- **Shared Layout & Components (`src/components/`)**:
  - `Header.tsx` — Announcement bar, logo, pincode/city delivery selector, search with live autocomplete, account menu, wishlist badge, cart badge, mobile drawer.
  - `Footer.tsx` — DB-driven categories, contact info, social links, policy links, newsletter signup.
  - `HeroCarousel.tsx` — Fully DB-driven 3-card hero carousel (adjusts dynamically to active banners).
  - `HomeClient.tsx` — Category icon strip, hero carousel, trust strip, In Demand, Best Sellers, New Arrivals, brand story, testimonials.
  - `ProductCard.tsx` — Discount badge, wishlist toggle, price/MRP, rating, Add to Cart.
  - `CatalogBrowser.tsx` — Reusable filterable/sortable product grid (category, price range, availability, sort).
  - `ProductDetailClient.tsx` — Image gallery, variant selector, stock status, Add to Cart/Buy Now, pincode checker, ingredients/benefits, reviews.
  - `AdminDashboardClient.tsx` — Full `/admin` panel (Overview KPIs, Products CRUD + image upload, Categories CRUD + custom delete & product reassignment modal, Orders workflow, Customers & roles, Coupons, Delivery pincodes, Banners, Site Content/SEO settings).
- **Customer Pages (`src/app/`)**:
  - `/` — Homepage
  - `/products` — All products listing
  - `/category/[slug]` — Category pages
  - `/products/[slug]` — Product details (with Schema.org `Product` JSON-LD)
  - `/search` — Search results
  - `/cart` — Shopping cart & coupon application
  - `/checkout` — Address form, pincode check, Razorpay test payment & COD
  - `/order-confirmation/[orderNumber]` — Order confirmation & printable invoice
  - `/track-order` — Public order tracking timeline (masked PII for unauthenticated visitors)
  - `/login`, `/register`, `/forgot-password`, `/reset-password` — Authentication pages
  - `/profile`, `/orders`, `/wishlist` — Customer account pages
  - `/about`, `/contact`, `/faq`, `/privacy-policy`, `/terms`, `/returns` — Informational & policy pages
  - `/robots.txt` & `/sitemap.xml` — Dynamic SEO routes (`src/app/robots.ts`, `src/app/sitemap.ts`)

---

## 2. Backend

Built with **Next.js App Router API Route Handlers** (`src/app/api/`) in **TypeScript**, validated with **Zod**, and protected by RBAC + rate limiting.

### Core Libraries (`src/lib/`)
- `prisma.ts` — Singleton Prisma Client instance.
- `auth.ts` — `bcryptjs` salted password hashing, DB-backed SHA-256 hashed HTTP-only sessions, `getCurrentUser()`, `requireUser()`, `requireAdmin()`, guest cart merging on login, Vercel `Secure` cookie enforcement.
- `razorpay.ts` — Server-side Razorpay order creation, `crypto.timingSafeEqual` HMAC-SHA256 payment & webhook signature verification (test-mode simulation disabled in `VERCEL_ENV === "production"`).
- `rate-limit.ts` — Sliding-window rate limiter (`429` + `Retry-After`) for sensitive auth and form endpoints.
- `revalidate.ts` — Centralized `revalidateStorefront()` helper calling `revalidatePath()` on `/`, layout, `/products`, `/search`, `/cart`, `/checkout`, `/sitemap.xml`, and affected category/product routes after admin mutations.
- `validation.ts` — Zod input validation schemas.
- `notifications.ts` — Logs Email/WhatsApp notification records to the database (SMTP/WhatsApp ready).
- `utils.ts` — Currency formatting (`INR`), slugify, discount/stock helpers, order/invoice ID generators.

### API Endpoints (`src/app/api/`)
- **Auth**: `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/verify-email`
- **Storefront**: `/api/products`, `/api/products/[slug]`, `/api/products/[slug]/reviews`, `/api/categories`, `/api/search/suggestions`, `/api/delivery/check`, `/api/coupons/validate`, `/api/newsletter`, `/api/contact`
- **Cart, Wishlist & Account**: `/api/cart`, `/api/cart/[itemId]`, `/api/wishlist`, `/api/addresses`, `/api/orders`, `/api/orders/[orderNumber]`
- **Checkout & Payments**: `/api/checkout`, `/api/payments/razorpay/verify` (atomic idempotent stock deduction), `/api/payments/razorpay/webhook`
- **Protected Admin (`ADMIN` / `SUPER_ADMIN` only)**: `/api/admin/overview`, `/api/admin/products`, `/api/admin/products/[id]`, `/api/admin/categories` (with transactional product reassignment on delete), `/api/admin/orders`, `/api/admin/orders/[id]`, `/api/admin/customers`, `/api/admin/coupons`, `/api/admin/delivery`, `/api/admin/banners`, `/api/admin/settings`, `/api/admin/upload` (signed Cloudinary persistent upload + local dev fallback)

---

## 3. Database

Managed with **Prisma ORM v6.5.0**:
- **Local Development**: **SQLite** (`prisma/schema.prisma` → `prisma/dev.db`)
- **Production**: **PostgreSQL** (`prisma/schema.postgresql.prisma` — compatible with Neon, Supabase, or Vercel Postgres)

### Data Models (22 Tables)
| Domain | Models |
|---|---|
| **Auth & Users** | `User`, `Session`, `PasswordResetToken`, `Address` |
| **Catalog** | `Category`, `Product`, `ProductImage`, `ProductVariant`, `Review` |
| **Shopping & Orders** | `CartItem`, `WishlistItem`, `Order`, `OrderItem`, `Payment`, `Coupon` |
| **Storefront & CMS** | `DeliveryLocation`, `Banner`, `SiteSetting`, `Testimonial` |
| **Engagement & Logs** | `NewsletterSubscriber`, `ContactMessage`, `NotificationLog` |

### Key Database Safeguards
- Atomic `prisma.$transaction` for category reassignment + delete, checkout order creation, and payment verification (prevents duplicate stock deduction).
- `Product` edits automatically sync the default `ProductVariant` price, weight, and stock.
- Existing orders, order items, and customer history are never deleted when categories are removed.

---

## Quick Start (Local Development)

```powershell
cd D:\projects\coorg-to-door
npm.cmd install
npm.cmd run db:push
npm.cmd run db:seed
npm.cmd run dev
```

Open:
- **Storefront**: `http://localhost:3000`
- **Admin Panel**: `http://localhost:3000/admin`

### Default Seeded Accounts (Local Dev Only)
- **Super Admin**: `admin@coorgtodoor.in` / `Admin@Coorg2026`
- **Demo Customer**: `customer@coorgtodoor.in` / `Customer@2026`
- **Sample Order ID**: `CTD-261220-DEMO`
- **Coupons**: `WILD10`, `COORG150`, `FIRSTORDER`

---

## NPM Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start local development server |
| `npm run build` | Generate Prisma Client (SQLite) & build Next.js app |
| `npm run build:vercel` | Generate Prisma Client (PostgreSQL) & build for Vercel |
| `npm run start` | Run production build locally |
| `npm run db:push` | Sync SQLite schema to local `dev.db` |
| `npm run db:seed` | Seed initial catalog, users, banners, coupons & settings |
| `npm run db:studio` | Open Prisma Studio visual database browser |
| `npm run db:pg:validate` | Validate PostgreSQL production schema |
| `npm run db:pg:push` | Push PostgreSQL schema (non-destructive) |
| `npm run db:pg:migrate` | Deploy PostgreSQL migrations |

---

## Additional Documentation

- `PRODUCTION_AUDIT_REPORT.md` — Security audit, fixes, and test results
- `DEPLOYMENT_CHECKLIST.md` — Step-by-step Neon/Supabase, Cloudinary, Razorpay Test Mode & Vercel deployment guide
- `TESTING_REPORT.md` — End-to-end automated test report
- `.env.example` — Environment variables template
