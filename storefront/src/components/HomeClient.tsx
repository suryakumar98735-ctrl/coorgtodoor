"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Home, Grid3X3, Leaf, Sprout, Mountain, Truck, ChevronRight, Star } from "lucide-react";
import { HeroCarousel, type BannerItem } from "./HeroCarousel";
import { ProductCard, type ProductCardData } from "./ProductCard";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
}

interface TestimonialItem {
  id: string;
  name: string;
  location: string;
  rating: number;
  quote: string;
}

interface HomeClientProps {
  categories: CategoryItem[];
  banners: BannerItem[];
  products: (ProductCardData & {
    isFeatured?: boolean;
    isInDemand?: boolean;
    isBestSeller?: boolean;
    isNewArrival?: boolean;
  })[];
  testimonials: TestimonialItem[];
  eyebrow: string;
}

export function HomeClient({
  categories,
  banners,
  products,
  testimonials,
  eyebrow,
}: HomeClientProps) {
  const [selectedSlug, setSelectedSlug] = useState("for-you");
  const [showAllInDemand, setShowAllInDemand] = useState(false);

  const isForYou = selectedSlug === "for-you";

  const filteredProducts =
    isForYou
      ? showAllInDemand
        ? products
        : products.slice(0, 6)
      : products.filter((p) => p.category?.slug === selectedSlug);

  const activeCategoryName =
    isForYou
      ? "In Demand"
      : categories.find((c) => c.slug === selectedSlug)?.name || "Products";

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);

  return (
    <div className="bg-white">
      {/* Category Icon Strip (Preserving exact 12-item circular strip from live site) */}
      <nav
        aria-label="Shop by category"
        className="border-b border-brand-line bg-white"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-3 flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
          {/* For You */}
          <button
            onClick={() => setSelectedSlug("for-you")}
            className={`flex flex-col items-center gap-1.5 shrink-0 pb-1.5 border-b-2 transition ${
              selectedSlug === "for-you"
                ? "border-brand-gold text-brand-coffee"
                : "border-transparent text-brand-text hover:text-brand-coffee"
            }`}
          >
            <span className="w-12 h-12 rounded-full bg-brand-sand border border-brand-border flex items-center justify-center">
              <Home className="w-5 h-5 text-brand-coffee" />
            </span>
            <span className="text-[12px] font-semibold whitespace-nowrap">For You</span>
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedSlug(cat.slug)}
              className={`flex flex-col items-center gap-1.5 shrink-0 pb-1.5 border-b-2 transition ${
                selectedSlug === cat.slug
                  ? "border-brand-gold text-brand-coffee"
                  : "border-transparent text-brand-text hover:text-brand-coffee"
              }`}
            >
              <span className="w-12 h-12 rounded-full overflow-hidden border border-brand-line bg-brand-cream flex items-center justify-center">
                {cat.imageUrl ? (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Leaf className="w-5 h-5 text-brand-coffee" />
                )}
              </span>
              <span className="text-[12px] font-medium whitespace-nowrap">{cat.name}</span>
            </button>
          ))}

          {/* More -> All Products */}
          <Link
            href="/products"
            className="flex flex-col items-center gap-1.5 shrink-0 pb-1.5 border-b-2 border-transparent text-brand-text hover:text-brand-coffee transition"
          >
            <span className="w-12 h-12 rounded-full bg-brand-cream border border-brand-line flex items-center justify-center">
              <Grid3X3 className="w-5 h-5 text-brand-coffee" />
            </span>
            <span className="text-[12px] font-medium whitespace-nowrap">More</span>
          </Link>
        </div>
      </nav>

      {/* Hero Carousel & Benefits Strip — visible only on "For You" tab */}
      {isForYou && (
        <>
          <HeroCarousel banners={banners} />

          {/* Benefits / Trust Strip */}
          <section
            aria-label="Why shop Coorg To Door"
            className="max-w-[1320px] mx-auto px-4 sm:px-6 my-4"
          >
            <div className="rounded-2xl border border-brand-line bg-brand-warm grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-brand-line">
              <div className="flex items-center gap-3 p-4 sm:px-6">
                <span className="w-10 h-10 rounded-full bg-brand-sand flex items-center justify-center shrink-0">
                  <Leaf className="w-5 h-5 text-brand-forest" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-ink">100% NATURAL</p>
                  <p className="text-xs text-brand-muted">No chemicals, no additives</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 sm:px-6">
                <span className="w-10 h-10 rounded-full bg-brand-sand flex items-center justify-center shrink-0">
                  <Sprout className="w-5 h-5 text-brand-gold-dark" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-ink">HANDPICKED</p>
                  <p className="text-xs text-brand-muted">Selected for best quality</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 sm:px-6">
                <span className="w-10 h-10 rounded-full bg-brand-sand flex items-center justify-center shrink-0">
                  <Mountain className="w-5 h-5 text-brand-coffee" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-ink">WILD & PURE</p>
                  <p className="text-xs text-brand-muted">From the forests of Coorg</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 sm:px-6">
                <span className="w-10 h-10 rounded-full bg-brand-sand flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5 text-brand-gold-dark" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-ink">DOORSTEP DELIVERY</p>
                  <p className="text-xs text-brand-muted">Freshness delivered to you</p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Main Product Grid (In Demand / Selected Category) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-gold-dark">
              {eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-ink mt-0.5 uppercase">
              {activeCategoryName}
            </h2>
          </div>
          {isForYou ? (
            <button
              onClick={() => setShowAllInDemand((v) => !v)}
              className="text-sm font-semibold text-brand-gold-dark hover:text-brand-coffee inline-flex items-center gap-0.5"
            >
              {showAllInDemand ? "Show less" : "View all"} <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <Link
              href={`/category/${selectedSlug}`}
              className="text-sm font-semibold text-brand-gold-dark hover:text-brand-coffee inline-flex items-center gap-0.5"
            >
              Explore category <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-brand-line bg-brand-cream p-10 text-center">
            <p className="text-base font-semibold text-brand-ink">Nothing wild found just yet.</p>
            <button
              onClick={() => setSelectedSlug("for-you")}
              className="btn-gold mt-4 px-5 py-2 rounded-xl text-sm font-semibold"
            >
              Clear filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Best Sellers, New Arrivals, Brand Story Promo & Testimonials — visible only on "For You" tab */}
      {isForYou && (
        <>
          {/* Best Sellers */}
          {bestSellers.length > 0 && (
            <section className="bg-brand-cream border-y border-brand-line py-12">
              <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
                <div className="flex items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-gold-dark">
                      Customer Favourites
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-ink mt-0.5 uppercase">
                      Best Sellers
                    </h2>
                  </div>
                  <Link
                    href="/products?sort=popular"
                    className="text-sm font-semibold text-brand-gold-dark hover:text-brand-coffee inline-flex items-center gap-0.5"
                  >
                    Shop all <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  {bestSellers.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* New Arrivals */}
          {newArrivals.length > 0 && (
            <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-forest">
                    Fresh Harvest Drops
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-ink mt-0.5 uppercase">
                    New Arrivals
                  </h2>
                </div>
                <Link
                  href="/products?sort=newest"
                  className="text-sm font-semibold text-brand-gold-dark hover:text-brand-coffee inline-flex items-center gap-0.5"
                >
                  See newest <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {newArrivals.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {/* Brand Story Promo Strip */}
          <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-4">
            <div className="rounded-3xl bg-brand-forest text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden relative">
              <div className="lg:col-span-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold-light">
                  Direct From Kodagu Estates
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight mt-2 uppercase">
                  Wild Harvested. Zero Middlemen. 100% Traceable.
                </h2>
                <p className="text-sm sm:text-base text-stone-200 mt-4 leading-relaxed max-w-xl">
                  Every jar of honey, bag of coffee beans, and pouch of black pepper comes straight from
                  partner family estates in Coorg—preserving traditional shade-grown farming and delivering
                  unmatched freshness to your kitchen.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/about"
                    className="btn-gold px-6 py-3 rounded-xl text-sm font-semibold"
                  >
                    Read Our Story
                  </Link>
                  <Link
                    href="/category/gift-packs"
                    className="px-6 py-3 rounded-xl text-sm font-semibold border border-white/30 hover:bg-white/10 transition"
                  >
                    Explore Gift Hampers
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-center">
                {[
                  { stat: "40+", label: "Partner Estates" },
                  { stat: "100%", label: "Pure & Unblended" },
                  { stat: "4.8★", label: "Customer Rating" },
                  { stat: "Pan-India", label: "Express Shipping" },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl bg-white/10 border border-white/15 p-5">
                    <p className="font-display text-2xl sm:text-3xl font-bold text-brand-gold-light">
                      {item.stat}
                    </p>
                    <p className="text-xs text-stone-200 mt-1">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Testimonials */}
          {testimonials.length > 0 && (
            <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-12 pb-4">
              <div className="text-center mb-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
                  Loved Across India
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-ink mt-1 uppercase">
                  What Our Customers Say
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-brand-line bg-brand-warm p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-0.5 mb-3">
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <p className="text-sm text-brand-text leading-relaxed italic">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-brand-line">
                      <p className="text-sm font-semibold text-brand-ink">{t.name}</p>
                      <p className="text-xs text-brand-muted">{t.location} • Verified Buyer</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
