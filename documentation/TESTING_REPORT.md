# Coorg To Door — Separated Architecture Testing Report

**Date**: 2026-12-22  
**Apps Built & Tested**:
- `backend/` — Shared Backend API (port `3002`)
- `storefront/` — Independent Customer Storefront (port `3000`)
- `admin/` — Independent Admin Dashboard (port `3001`)

---

## Production Build Results
- `backend/` (`prisma generate && next build`) → **PASS** (35 routes + CORS middleware, 0 errors)
- `storefront/` (`next build`) → **PASS** (25 customer routes + `/robots.txt` + `/sitemap.xml`, 0 errors)
- `admin/` (`next build`) → **PASS** (`/` + `/login`, `noindex` headers, 0 errors)

---

## Cross-App Live End-to-End Tests (10 / 10 Passed)

| # | Check | Result | Verified Behavior |
|---|---|---|---|
| 1 | `BACKEND_HEALTH_3002` | PASS | `/api/health` returned `database: "connected"` |
| 2 | `STOREFRONT_HOME_3000` | PASS | Renders live products & brand from `backend:3002` |
| 3 | `STOREFRONT_NO_ADMIN_ROUTE` | PASS | `http://localhost:3000/admin` returns HTTP `404` |
| 4 | `STOREFRONT_SEO_3000` | PASS | `/sitemap.xml` and `/robots.txt` served dynamically |
| 5 | `ADMIN_APP_LOGIN_PAGE_3001` | PASS | Independent admin login loads HTTP `200` |
| 6 | `ADMIN_PROXY_RBAC_DENY_CUSTOMER` | PASS | Customer blocked on `admin:3001/api/admin/overview` (HTTP `403`) |
| 7 | `CROSS_APP_CAT_SYNC_3001_TO_3000` | PASS | Category created in `admin:3001` renders immediately on `storefront:3000/` |
| 8 | `CROSS_APP_PROD_PRICE_SYNC` | PASS | Product created & price edited (`₹333`) in `admin:3001` renders live on `storefront:3000` PDP |
| 9 | `CROSS_APP_DELETE_CLEANUP_SYNC` | PASS | Product & category deleted via `admin:3001`, immediately gone from `storefront:3000/` |
| 10 | `STOREFRONT_PROXY_PII_MASKED` | PASS | Public order tracking via `storefront:3000/api/orders/CTD-261220-DEMO` masks PII |

All temporary test records were cleaned up; original root app and database backups in `database/backups/` remain untouched.
