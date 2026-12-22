"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard, type ProductCardData } from "./ProductCard";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface CatalogBrowserProps {
  title: string;
  subtitle?: string;
  products: (ProductCardData & { createdAt?: string; salesCount?: number })[];
  categories: CategoryOption[];
  initialCategory?: string;
  initialSort?: string;
  searchQuery?: string;
}

export function CatalogBrowser({
  title,
  subtitle,
  products,
  categories,
  initialCategory = "all",
  initialSort = "popular",
  searchQuery = "",
}: CatalogBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState(initialSort);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = [...products];
    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category?.slug === selectedCategory);
    }
    if (maxPrice < 2000) {
      list = list.filter((p) => p.salePrice <= maxPrice);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.stockQty > 0);
    }
    if (sort === "price_asc") list.sort((a, b) => a.salePrice - b.salePrice);
    else if (sort === "price_desc") list.sort((a, b) => b.salePrice - a.salePrice);
    else if (sort === "rating") list.sort((a, b) => b.ratingAvg - a.ratingAvg);
    else if (sort === "newest")
      list.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    else list.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
    return list;
  }, [products, selectedCategory, maxPrice, inStockOnly, sort]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setMaxPrice(2000);
    setInStockOnly(false);
    setSort("popular");
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-brand-line">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-gold-dark">
            Coorg To Door Store
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-ink uppercase mt-0.5">
            {title}
          </h1>
          {subtitle && <p className="text-sm text-brand-muted mt-1">{subtitle}</p>}
          {searchQuery && (
            <p className="text-sm text-brand-text mt-1">
              Showing {filtered.length} result{filtered.length === 1 ? "" : "s"} for{" "}
              <span className="font-semibold text-brand-coffee">&ldquo;{searchQuery}&rdquo;</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowMobileFilters((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-brand-line text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm font-medium text-brand-ink focus:outline-none focus:border-brand-gold"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-6 ${
            showMobileFilters ? "block" : "hidden lg:block"
          }`}
        >
          <div className="rounded-2xl border border-brand-line bg-brand-warm p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-ink">Filters</h2>
              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-brand-gold-dark hover:underline flex items-center gap-0.5"
              >
                <X className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Category */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2.5">
                Category
              </p>
              <div className="space-y-1.5">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition ${
                    selectedCategory === "all"
                      ? "bg-brand-sand text-brand-coffee font-semibold"
                      : "text-brand-text hover:bg-brand-cream"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.slug)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition ${
                      selectedCategory === c.slug
                        ? "bg-brand-sand text-brand-coffee font-semibold"
                        : "text-brand-text hover:bg-brand-cream"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="pt-4 border-t border-brand-line">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                  Max Price
                </p>
                <span className="text-xs font-bold text-brand-coffee">
                  {maxPrice >= 2000 ? "Any" : `₹${maxPrice}`}
                </span>
              </div>
              <input
                type="range"
                min={200}
                max={2000}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#b77d37]"
              />
              <div className="flex justify-between text-[11px] text-brand-muted mt-1">
                <span>₹200</span>
                <span>₹2,000+</span>
              </div>
            </div>

            {/* Availability */}
            <div className="pt-4 border-t border-brand-line">
              <label className="flex items-center gap-2.5 text-sm text-brand-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#b77d37]"
                />
                In stock only
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-brand-line bg-brand-cream p-12 text-center">
              <h3 className="text-lg font-bold text-brand-ink">No matching products found</h3>
              <p className="text-sm text-brand-muted mt-1">
                Try adjusting your price range, category filter, or search term.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  onClick={resetFilters}
                  className="btn-gold px-5 py-2.5 rounded-xl text-sm font-semibold"
                >
                  Clear Filters
                </button>
                <Link
                  href="/products"
                  className="px-5 py-2.5 rounded-xl border border-brand-line bg-white text-sm font-semibold text-brand-ink"
                >
                  Browse All
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
