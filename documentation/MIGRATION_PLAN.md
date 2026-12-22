# Coorg To Door — Migration Plan & Inventory

## Original Backup
- Original monolithic app at `D:\projects\coorg-to-door\` (`src/`, `prisma/`, `public/`) is **preserved untouched**.
- Pre-migration database backup stored in `database/backups/dev.db.pre_split.*`.
- Working shared database copied to `database/dev.db` (zero records deleted or reset).

## Component & Route Mapping

| Original Location | New Location | Notes |
|---|---|---|
| `prisma/schema.prisma`, `schema.postgresql.prisma`, `seed.ts`, `dev.db` | `database/` | Single shared schema & DB source of truth |
| `src/lib/utils.ts` + domain types | `shared/src/` | Reusable TypeScript types & helpers |
| `src/app/api/**` | `backend/src/app/api/**` | Plus `/api/health`, `/api/storefront/config`, `/api/storefront/home` |
| `src/lib/{auth,prisma,razorpay,rate-limit,revalidate,notifications,validation}.ts` | `backend/src/lib/` | Adds `COOKIE_DOMAIN` support |
| `src/app/{page,products,category,search,cart,checkout,order-confirmation,track-order,login,register,forgot-password,reset-password,profile,orders,wishlist,about,contact,faq,privacy-policy,terms,returns,robots,sitemap}` | `storefront/src/app/` | Fetches from `backend/` API (`no-store`) — zero Prisma |
| `src/components/{Header,Footer,BrandLogo,HeroCarousel,HomeClient,ProductCard,CatalogBrowser,ProductDetailClient,StoreProvider}` | `storefront/src/components/` | Admin portal link points to `NEXT_PUBLIC_ADMIN_URL` |
| `src/app/admin/page.tsx` + `src/components/AdminDashboardClient.tsx` | `admin/src/` | Standalone app with `/login`, `AdminShell`, and `StoreProvider` |

## Zero Data Loss Guarantee
All 22 Prisma models (`User`, `Session`, `PasswordResetToken`, `Category`, `Product`, `ProductImage`, `ProductVariant`, `CartItem`, `Address`, `Order`, `OrderItem`, `Payment`, `Coupon`, `Review`, `WishlistItem`, `DeliveryLocation`, `Banner`, `SiteSetting`, `Testimonial`, `NewsletterSubscriber`, `ContactMessage`, `NotificationLog`) remain identical across SQLite and PostgreSQL.
