# Coorg To Door — Phase 1 Pre-Deployment Audit

- **GitHub Repository**: `https://github.com/suryakumar98735-ctrl/coorgtodoor.git` (`main...origin/main`, commit `f851b0f`)
- **Tracked Files**: `234` files — **0 sensitive files tracked** (`.env`, `.env.local`, `*.db`, backups, `node_modules/`, `.next/`, local uploads all excluded)
- **Cross-App Imports**: **None** — `backend/`, `storefront/`, and `admin/` are each 100% self-contained
- **Vercel Configs**: Verified (`backend/vercel.json` uses `npm run build:vercel`, `storefront/vercel.json`, `admin/vercel.json` includes `X-Robots-Tag: noindex, nofollow`, all pinned to `bom1`)
- **Local Production Builds**: Previously passed (`backend/`, `storefront/`, `admin/` — 0 errors)
- **Current Blocker**: `vercel` CLI is not installed/authenticated on this machine, and staging/preview external credentials (`DATABASE_URL`, `CLOUDINARY_*`, `RAZORPAY_*`) have not been provided yet.
