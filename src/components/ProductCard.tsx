"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Star, Check } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatINR } from "@/lib/utils";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  weight: string;
  regularPrice: number;
  salePrice: number;
  discountPct: number;
  stockQty: number;
  ratingAvg: number;
  ratingCount: number;
  category?: { name: string; slug: string };
  images: Array<{ url: string; altText?: string | null }>;
  variants?: Array<{ id: string; label: string; isDefault: boolean }>;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addToCart, toggleWishlist, wishlistIds } = useStore();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const isSaved = wishlistIds.includes(product.id);
  const imageUrl =
    product.images[0]?.url ||
    "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80";
  const defaultVariantId =
    product.variants?.find((v) => v.isDefault)?.id || product.variants?.[0]?.id || null;
  const outOfStock = product.stockQty <= 0;

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (outOfStock || adding) return;
    setAdding(true);
    const ok = await addToCart(product.id, defaultVariantId, 1);
    setAdding(false);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1400);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-brand-line overflow-hidden flex flex-col hover:shadow-card-hover hover:border-brand-border transition-all duration-300">
      {/* Image Area */}
      <div className="relative aspect-square bg-brand-cream overflow-hidden">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {product.discountPct > 0 && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-gold text-white text-[11px] font-bold tracking-wide shadow-sm">
            {product.discountPct}% OFF
          </span>
        )}

        {outOfStock && (
          <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-brand-ink/85 text-white text-[11px] font-semibold">
            Out of Stock
          </span>
        )}

        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label="Save product to wishlist"
          className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur border border-brand-line flex items-center justify-center transition ${
            isSaved
              ? "text-red-500 opacity-100"
              : "text-brand-muted hover:text-red-500 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? "fill-red-500" : ""}`} />
        </button>
      </div>

      {/* Info Area */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1">
        {product.category && (
          <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-gold-dark mb-1">
            {product.category.name}
          </p>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="text-sm font-semibold text-brand-ink hover:text-brand-coffee line-clamp-1 leading-snug"
        >
          {product.name}
        </Link>
        <p className="text-xs text-brand-muted mt-0.5">{product.weight}</p>

        {/* Price Row */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-base font-bold text-brand-ink">
            {formatINR(product.salePrice)}
          </span>
          {product.regularPrice > product.salePrice && (
            <span className="text-xs text-brand-muted line-through">
              {formatINR(product.regularPrice)}
            </span>
          )}
        </div>

        {/* Rating Row */}
        <div className="flex items-center gap-1 mt-1.5 mb-3">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-semibold text-brand-ink">{product.ratingAvg.toFixed(1)}</span>
          <span className="text-[11px] text-brand-muted">({product.ratingCount})</span>
        </div>

        {/* CTA Button */}
        <button
          onClick={handleAdd}
          disabled={outOfStock || adding}
          className="btn-gold mt-auto w-full h-10 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5"
        >
          {added ? (
            <>
              <Check className="w-4 h-4" /> Added!
            </>
          ) : outOfStock ? (
            "Out of Stock"
          ) : adding ? (
            "Adding..."
          ) : (
            <>
              <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}
