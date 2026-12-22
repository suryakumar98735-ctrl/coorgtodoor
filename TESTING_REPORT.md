# Coorg To Door — End-to-End Testing Report

**Date**: 2026-12-21  
**Project Path**: `D:\projects\coorg-to-door`  
**Build Status**: PASS (`next build` compiled 50 routes, 0 errors, 0 type errors)  
**Test Environment**: Local production build (`next start -p 3099`) with SQLite Prisma DB

---

## Automated Workflow Results (29 / 29 Passed)

| Check | Result | Details |
|---|---|---|
| `PAGE /` | PASS | HTTP 200 |
| `PAGE /products` | PASS | HTTP 200 |
| `PAGE /category/coffee` | PASS | HTTP 200 |
| `PAGE /category/superfoods` | PASS | HTTP 200 (seeded with 2 real products) |
| `PAGE /products/coorg-wild-coffee-beans` | PASS | HTTP 200 |
| `PAGE /cart` | PASS | HTTP 200 |
| `PAGE /checkout` | PASS | HTTP 200 |
| `PAGE /login` | PASS | HTTP 200 |
| `PAGE /register` | PASS | HTTP 200 |
| `PAGE /track-order` | PASS | HTTP 200 |
| `PAGE /about` | PASS | HTTP 200 |
| `PAGE /contact` | PASS | HTTP 200 |
| `PAGE /faq` | PASS | HTTP 200 |
| `ADMIN_GUARD` (`/api/admin/overview`) | PASS | Unauthenticated blocked with HTTP 401 |
| `SEARCH_API` (`/api/products?q=pepper`) | PASS | Returns matching products |
| `CATEGORIES_API` | PASS | 10 active categories returned |
| `CUSTOMER_REGISTER` | PASS | Creates hashed user + HTTP-only session cookie |
| `CART_ADD` | PASS | Persistent DB cart (`items=2, subtotal=1190`) |
| `CART_UPDATE` | PASS | Updates quantity (`qty=3, subtotal=1785`) |
| `COUPON_WILD10` | PASS | Server-side discount calculation (`discount=179`) |
| `CHECKOUT_CREATE` | PASS | Creates order + Razorpay test order (`total=1606`) |
| `BAD_SIGNATURE_REJECT` | PASS | Invalid signature rejected with HTTP 400 |
| `PAYMENT_VERIFY` | PASS | Valid HMAC signature verifies & marks order `PAID` |
| `TRACK_ORDER` | PASS | Live status returned (`CONFIRMED` / `PAID`) |
| `ADMIN_LOGIN` | PASS | Authenticates `SUPER_ADMIN` role |
| `ADMIN_OVERVIEW` | PASS | Returns live revenue, orders, customers, products |
| `ADMIN_PRODUCT_CREATE` | PASS | Persists new product via Prisma |
| `ADMIN_PRODUCT_EDIT` | PASS | Updates stock (`40`) & sale price (`399`) |
| `ADMIN_ORDER_STATUS` | PASS | Updates status to `SHIPPED` + tracking history |
| `ADMIN_PRODUCT_DELETE` | PASS | Deletes product cleanly |

---

## Bug Found & Fixed During Testing

- **Issue**: Session cookies set with `secure: process.env.NODE_ENV === "production"` were dropped by HTTP clients when running `next start` locally over `http://localhost`.
- **Fix**: Updated `src/lib/auth.ts` to derive the `secure` cookie flag from whether `NEXT_PUBLIC_APP_URL` starts with `https://`, so local HTTP testing and HTTPS Vercel production both work correctly.
