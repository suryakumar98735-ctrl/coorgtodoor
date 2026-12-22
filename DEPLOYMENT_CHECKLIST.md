# Coorg To Door — Production Deployment Guide & Checklist

This guide prepares `D:\projects\coorg-to-door` for a **safe Vercel Preview deployment** using PostgreSQL (Neon or Supabase), Cloudinary persistent image storage, and Razorpay **Test Mode**.

> **Safety Rule**: Never deploy directly over your live site or switch to live Razorpay payments until all preview tests pass and you explicitly approve.

---

## Step 1 — Create PostgreSQL Database (Choose Neon OR Supabase)

### Option A: Neon (Recommended — Fastest Serverless Setup)
1. Go to https://console.neon.tech and sign up / log in.
2. Click **Create Project** → Name: `coorg-to-door-prod` → Region: **Singapore (`ap-southeast-1`)** or **Mumbai** (closest to India).
3. Copy the **Connection String** (`postgresql://...sslmode=require`).
4. Keep this value ready for `DATABASE_URL` in Vercel.

### Option B: Supabase
1. Go to https://supabase.com/dashboard and click **New Project**.
2. Name: `coorg-to-door`, set a strong DB password, Region: **South Asia (Mumbai `ap-south-1`)**.
3. Go to **Project Settings → Database → Connection string → URI**.
4. Copy the pooled connection string (`?pgbouncer=true&connection_limit=1` or direct URI on port `5432` for migrations).

---

## Step 2 — Run Safe Schema Push (PostgreSQL Only, Zero Data Loss)

Locally (without modifying your existing SQLite `dev.db`), set `DATABASE_URL` temporarily in PowerShell and sync the PostgreSQL schema:

```powershell
cd D:\projects\coorg-to-door
$env:DATABASE_URL="YOUR_NEON_OR_SUPABASE_POSTGRES_URL"

# 1. Validate schema
npm.cmd run db:pg:validate

# 2. Push tables safely (non-destructive; never deletes existing rows)
npm.cmd run db:pg:push

# 3. ONLY for a brand-new empty DB, seed initial catalog + admin account:
#    Set your own strong SEED_ADMIN_PASSWORD first!
$env:SEED_ADMIN_EMAIL="admin@yourdomain.com"
$env:SEED_ADMIN_PASSWORD="YOUR_STRONG_UNIQUE_PASSWORD"
npx.cmd tsx prisma/seed.ts

# 4. Clear temp env vars from shell
Remove-Item Env:\DATABASE_URL, Env:\SEED_ADMIN_EMAIL, Env:\SEED_ADMIN_PASSWORD
```

---

## Step 3 — Configure Cloudinary (Persistent Image Storage)

Local `/public/uploads` is temporary on Vercel serverless. Cloudinary keeps all product/category/banner images permanently.

1. Go to https://cloudinary.com and create a free account.
2. From the **Dashboard**, copy:
   - **Cloud Name** → `CLOUDINARY_CLOUD_NAME`
   - **API Key** → `CLOUDINARY_API_KEY`
   - **API Secret** → `CLOUDINARY_API_SECRET` (server-only, never share publicly)

---

## Step 4 — Configure Razorpay (Test Mode First)

1. Go to https://dashboard.razorpay.com and make sure the top toggle is set to **Test Mode**.
2. Navigate to **Account & Settings → API Keys → Generate Test Key**.
3. Copy:
   - **Key ID** (`rzp_test_...`) → set for BOTH `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_ID`
   - **Key Secret** → `RAZORPAY_KEY_SECRET` (server-only)
4. Navigate to **Account & Settings → Webhooks → Add New Webhook**:
   - **Webhook URL**: `https://<YOUR-PREVIEW-OR-PROD-DOMAIN>/api/payments/razorpay/webhook`
   - **Secret**: Generate a strong secret → save as `RAZORPAY_WEBHOOK_SECRET`
   - **Active Events**: check `payment.captured` and `payment.failed`

---

## Step 5 — Vercel Environment Variables Audit

Add these in **Vercel Project → Settings → Environment Variables**:

| Variable | Required | Exposure | Where to Get |
|---|---|---|---|
| `DATABASE_URL` | Yes | Server only | Neon / Supabase URI |
| `AUTH_SECRET` | Yes | Server only | Random 32+ char string |
| `NEXT_PUBLIC_APP_URL` | Yes | Public | `https://<your-project>.vercel.app` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Yes | Public | Razorpay Test Key ID (`rzp_test_...`) |
| `RAZORPAY_KEY_ID` | Yes | Server only | Same Razorpay Test Key ID |
| `RAZORPAY_KEY_SECRET` | Yes | Server only | Razorpay Test Key Secret |
| `RAZORPAY_WEBHOOK_SECRET` | Yes | Server only | Razorpay Webhook Secret |
| `CLOUDINARY_CLOUD_NAME` | Yes | Server only | Cloudinary Dashboard |
| `CLOUDINARY_API_KEY` | Yes | Server only | Cloudinary Dashboard |
| `CLOUDINARY_API_SECRET` | Yes | Server only | Cloudinary Dashboard |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Optional | Server only | Resend / Brevo / Gmail SMTP |
| `WHATSAPP_API_URL`, `WHATSAPP_API_TOKEN`, `WHATSAPP_FROM_NUMBER` | Optional | Server only | Meta WhatsApp Cloud API |

Generate a strong `AUTH_SECRET` in PowerShell:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Step 6 — Vercel Project Configuration (Already Done)

- `vercel.json` is pre-configured with:
  - `buildCommand`: `npm run build:vercel` (runs `prisma generate --schema=prisma/schema.postgresql.prisma && next build`)
  - `regions`: `["bom1"]` (Mumbai — fast latency across India)
  - Security headers: HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`
- `.gitignore` already excludes `.env`, `prisma/*.db`, and `public/uploads/*`.

---

## Step 7 — Preview Verification Checklist

Before approving production promotion, test every flow on the **Preview URL**:

- [ ] Homepage loads categories, banners, products, and announcement bar from PostgreSQL
- [ ] Customer registration & login succeed with `Secure; HttpOnly; SameSite=Lax` cookie
- [ ] Product search, category filters, and product details load cleanly (mobile + desktop)
- [ ] Admin login → `/admin` loads live KPIs
- [ ] Admin uploads a product image → URL points to `res.cloudinary.com` and persists after reload
- [ ] Admin edits category name/image, product price/stock, and banner → reflects immediately on `/`
- [ ] Cart add/update + coupon `WILD10` apply correctly
- [ ] Checkout with Razorpay **Test Mode** card/UPI completes and `/verify` marks order `PAID`
- [ ] `/track-order` shows masked PII when logged out, full details when logged in as owner/admin
- [ ] `/robots.txt` and `/sitemap.xml` return valid production domain URLs
- [ ] Confirm default/seed admin password has been changed to a unique strong password

---

## Do NOT Switch Until Approved
- Keep `RAZORPAY_KEY_ID` on `rzp_test_...` until you complete a real preview test order and explicitly approve live payments.
- Only assign your production domain (`coorg-to-door.vercel.app`) after all checklist items above pass.
