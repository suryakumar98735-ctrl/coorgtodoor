# Separate Vercel Deployment Guide

Deploy **3 independent Vercel projects** pointing to the same Git repository with different **Root Directory** settings.

## 1. Backend API (`https://api.coorgtodoor.in`)
- **Root Directory**: `backend`
- **Build Command**: `npm run build:vercel` (already set in `backend/vercel.json`)
- **Environment Variables**:
  - `DATABASE_URL` (Neon / Supabase PostgreSQL URI)
  - `AUTH_SECRET` (32+ char random secret)
  - `NEXT_PUBLIC_APP_URL` = `https://api.coorgtodoor.in`
  - `COOKIE_DOMAIN` = `.coorgtodoor.in`
  - `ALLOWED_ORIGINS` = `https://coorgtodoor.in,https://www.coorgtodoor.in,https://admin.coorgtodoor.in`
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (Test Mode first)
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

## 2. Customer Storefront (`https://coorgtodoor.in`)
- **Root Directory**: `storefront`
- **Environment Variables**:
  - `BACKEND_API_URL` = `https://api.coorgtodoor.in`
  - `NEXT_PUBLIC_APP_URL` = `https://coorgtodoor.in`
  - `NEXT_PUBLIC_ADMIN_URL` = `https://admin.coorgtodoor.in`
  - `NEXT_PUBLIC_RAZORPAY_KEY_ID` = `rzp_test_...`

## 3. Admin Dashboard (`https://admin.coorgtodoor.in`)
- **Root Directory**: `admin`
- **Environment Variables**:
  - `BACKEND_API_URL` = `https://api.coorgtodoor.in`
  - `NEXT_PUBLIC_APP_URL` = `https://admin.coorgtodoor.in`
  - `NEXT_PUBLIC_STOREFRONT_URL` = `https://coorgtodoor.in`

## Local Development (3 Terminals)
```powershell
# Terminal 1 — Shared Backend API (http://localhost:3002)
cd D:\projects\coorg-to-door\backend
npm.cmd run dev

# Terminal 2 — Customer Storefront (http://localhost:3000)
cd D:\projects\coorg-to-door\storefront
npm.cmd run dev

# Terminal 3 — Admin Dashboard (http://localhost:3001)
cd D:\projects\coorg-to-door\admin
npm.cmd run dev
```

## Database Setup (PostgreSQL Production)
```powershell
cd D:\projects\coorg-to-door\backend
$env:DATABASE_URL="postgresql://..."
npm.cmd run db:pg:validate
npm.cmd run db:pg:push
```
*(Never run `db:seed` over an existing production database.)*
