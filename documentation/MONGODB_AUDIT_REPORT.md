# Coorg To Door — MongoDB Atlas Compatibility Audit

**Status**: AUDIT ONLY — No database created, no existing schemas modified, no data touched, no deployment triggered.  
**Proposed Schema**: [schema.mongodb.prisma](file:///D:/projects/coorg-to-door/backend/prisma/schema.mongodb.prisma)

---

## 1. Executive Summary

All **22 Prisma models** and **35 backend API routes** are highly compatible with **MongoDB Atlas + Prisma 6.5.0**.  
Because `storefront/` and `admin/` talk strictly through `backend/` REST APIs, **neither frontend app requires any code changes** — API contracts remain 100% identical.

---

## 2. Schema Changes Required (PostgreSQL → MongoDB)

| Area | PostgreSQL Schema | MongoDB Atlas Schema |
|---|---|---|
| Datasource | `provider = "postgresql"` | `provider = "mongodb"` |
| Primary Keys (all 22 models) | `id String @id @default(cuid())` | `id String @id @default(auto()) @map("_id") @db.ObjectId` |
| Foreign Keys (`userId`, `categoryId`, `productId`, `variantId`, `orderId`) | `String` / `String?` | `String @db.ObjectId` / `String? @db.ObjectId` |
| `User.verificationToken` | `String? @unique` | `String?` + `@@index([verificationToken])` *(avoids MongoDB duplicate-`null` unique-index error!)* |
| Migrations | `prisma migrate deploy` | **Not supported on MongoDB** — use `prisma db push` (collections + indexes) |

---

## 3. Exact Backend Code Changes Needed (3 Files + 1 Helper)

Only **3 small query changes** are required across the entire `backend/src/` codebase:

1. **`backend/src/app/api/health/route.ts`** (HIGH — will crash on MongoDB otherwise)
   - Current: `` await prisma.$queryRaw`SELECT 1`; ``
   - MongoDB Fix: `await prisma.$runCommandRaw({ ping: 1 });`
2. **`backend/src/app/api/products/route.ts` & `backend/src/app/api/search/suggestions/route.ts`** (MEDIUM — case-sensitive search)
   - Current: `{ name: { contains: q } }`
   - MongoDB Fix: `{ name: { contains: q, mode: "insensitive" } }`
3. **`backend/src/app/api/auth/verify-email/route.ts`** (MEDIUM — matches non-`@unique` `verificationToken`)
   - Change `prisma.user.findUnique({ where: { verificationToken: token } })` → `prisma.user.findFirst({ where: { verificationToken: token } })`.
4. **ObjectId Validation Helper (`isValidObjectId`)** (MEDIUM — prevents HTTP 500 `P2023` on bad IDs)
   - Validate `/^[0-9a-fA-F]{24}$/` before `findUnique({ where: { id } })` on `/api/admin/products/[id]`, `/api/admin/categories`, `/api/admin/orders/[id]`, `/api/admin/coupons`, `/api/admin/banners`, `/api/admin/delivery`, `/api/cart/[itemId]`, `/api/addresses`.

**Frontend Changes**:
- `storefront/`: **0 code changes**
- `admin/`: **0 code changes**

---

## 4. Compatibility Risks & Mitigations

| Risk | Severity | Details & Mitigation |
|---|---|---|
| **Replica-Set Requirement for Transactions** | **High** | `prisma.$transaction` is used in **5 files** (`checkout`, `razorpay/verify`, `razorpay/webhook`, `admin/categories`, `auth/reset-password`). **MongoDB Atlas (M0 free / Flex / Dedicated) runs as a replica set**, so transactions work out of the box. Do not use a standalone self-hosted MongoDB instance. |
| **Duplicate `null` on `User.verificationToken`** | **High** | MongoDB unique indexes reject a second user whose `verificationToken` is `null`. Fixed in proposed schema by replacing `@unique` with `@@index`. |
| **Invalid ObjectId Throws `P2023` (500)** | **Medium** | Malformed IDs (e.g. `nonexistent_cat_id`) throw instead of returning `null`. Mitigate with `/^[0-9a-fA-F]{24}$/` check returning `400`/`404`. |
| **Prisma Migrate Not Supported** | **Medium** | MongoDB uses `prisma db push --schema=prisma/schema.mongodb.prisma` to sync indexes and unique constraints. |
| **Decimal Precision on Money** | **Low** | Prices are stored as `Float` (same as current SQLite/PostgreSQL). Totals are rounded to integer INR/paise on Razorpay order creation. |
| **SQLite `dev.db` Kept Separate** | **None** | Local `database/dev.db` and `backend/prisma/schema.postgresql.prisma` remain untouched. |

---

## 5. Step-by-Step Migration & Testing Plan (After Approval)

1. You create a **MongoDB Atlas M0/Flex staging cluster** (region: Mumbai `ap-south-1`), whitelist Vercel IPs (`0.0.0.0/0` with strong DB user password), and copy the `mongodb+srv://.../<dbName>?retryWrites=true&w=majority` URI.
2. Add `DATABASE_URL` to `coorg-to-door-backend` Vercel Preview environment variables (never paste in chat).
3. Apply the 3 backend code updates + ObjectId validation helper above.
4. Update `backend/package.json` `build:vercel` to `prisma generate --schema=prisma/schema.mongodb.prisma && next build`.
5. Run `npx prisma db push --schema=prisma/schema.mongodb.prisma` against **staging Atlas only** (and seed initial catalog/admin if DB is empty).
6. Redeploy `coorg-to-door-backend` Preview and verify:
   - `/api/health` → `database: "connected"` (`$runCommandRaw({ ping: 1 })`)
   - Auth register/login/verify-email (multiple users with `verificationToken: null`)
   - Admin CRUD (products, categories + reassign & delete, banners, coupons, orders)
   - Storefront search (`mode: "insensitive"`), cart, checkout, Razorpay test HMAC verify
   - Invalid ObjectId returns `400`/`404` (never `500`)
