"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  Heart,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Leaf,
  Minus,
  Plus,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatINR } from "@/lib/utils";
import { ProductCard, type ProductCardData } from "./ProductCard";

interface ProductDetailProps {
  product: {
    id: string;
    name: string;
    slug: string;
    shortDesc: string | null;
    description: string;
    regularPrice: number;
    salePrice: number;
    discountPct: number;
    sku: string;
    weight: string;
    stockQty: number;
    ingredients: string | null;
    benefits: string | null;
    origin: string | null;
    storageInstructions: string | null;
    ratingAvg: number;
    ratingCount: number;
    category: { name: string; slug: string };
    images: Array<{ id: string; url: string; altText: string | null }>;
    variants: Array<{
      id: string;
      label: string;
      sku: string;
      weight: string;
      regularPrice: number;
      salePrice: number;
      stockQty: number;
      isDefault: boolean;
    }>;
    reviews: Array<{
      id: string;
      authorName: string;
      rating: number;
      title: string | null;
      comment: string;
      isVerifiedPurchase: boolean;
      createdAt: string;
    }>;
  };
  related: ProductCardData[];
}

export function ProductDetailClient({ product, related }: ProductDetailProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlistIds, user, toast } = useStore();
  const [activeImage, setActiveImage] = useState(0);
  const defaultVariant =
    product.variants.find((v) => v.isDefault) || product.variants[0] || null;
  const [selectedVariant, setSelectedVariant] = useState(defaultVariant);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const [pincode, setPincode] = useState("");
  const [deliveryInfo, setDeliveryInfo] = useState<string | null>(null);

  const [reviews, setReviews] = useState(product.reviews);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [submittingRev, setSubmittingRev] = useState(false);

  const price = selectedVariant?.salePrice ?? product.salePrice;
  const mrp = selectedVariant?.regularPrice ?? product.regularPrice;
  const stock = selectedVariant?.stockQty ?? product.stockQty;
  const isSaved = wishlistIds.includes(product.id);
  const images =
    product.images.length > 0
      ? product.images
      : [{ id: "fallback", url: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80", altText: product.name }];

  const handleAdd = async (goCheckout = false) => {
    setAdding(true);
    const ok = await addToCart(product.id, selectedVariant?.id ?? null, qty);
    setAdding(false);
    if (ok && goCheckout) {
      router.push("/checkout");
    }
  };

  const checkDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/delivery/check?pincode=${encodeURIComponent(pincode)}`);
    const data = await res.json();
    setDeliveryInfo(res.ok ? data.message : data.error || "Invalid pincode");
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast("Please sign in to write a review", "error");
      router.push("/login");
      return;
    }
    setSubmittingRev(true);
    const res = await fetch(`/api/products/${product.slug}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: revRating, title: revTitle, comment: revComment }),
    });
    const data = await res.json();
    setSubmittingRev(false);
    if (!res.ok) {
      toast(data.error || "Could not submit review", "error");
      return;
    }
    setReviews((prev) => [{ ...data.review, createdAt: new Date().toISOString() }, ...prev]);
    setRevTitle("");
    setRevComment("");
    toast("Review published! Thank you.");
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-brand-muted mb-6 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-brand-coffee">Home</Link>
        <span>/</span>
        <Link href={`/category/${product.category.slug}`} className="hover:text-brand-coffee">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-brand-ink font-medium">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="aspect-square rounded-3xl overflow-hidden border border-brand-line bg-brand-cream relative">
            <img
              src={images[activeImage]?.url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.discountPct > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-brand-gold text-white text-xs font-bold shadow">
                {product.discountPct}% OFF
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    i === activeImage ? "border-brand-gold" : "border-brand-line opacity-75"
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Purchase */}
        <div className="lg:col-span-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-gold-dark">
            {product.category.name}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-ink mt-1 uppercase">
            {product.name}
          </h1>

          <div className="flex items-center gap-3 mt-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.ratingAvg.toFixed(1)}
            </span>
            <span className="text-xs text-brand-muted">{reviews.length || product.ratingCount} ratings</span>
            <span className="text-xs text-brand-muted">• SKU: {selectedVariant?.sku ?? product.sku}</span>
          </div>

          {product.shortDesc && (
            <p className="text-sm sm:text-base text-brand-text mt-4 leading-relaxed">
              {product.shortDesc}
            </p>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mt-5 pb-5 border-b border-brand-line">
            <span className="text-3xl font-bold text-brand-ink">{formatINR(price)}</span>
            {mrp > price && (
              <>
                <span className="text-base text-brand-muted line-through">{formatINR(mrp)}</span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Save {formatINR(mrp - price)}
                </span>
              </>
            )}
            <span className="text-xs text-brand-muted ml-auto">Inclusive of all taxes</span>
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2.5">
                Pack Size
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      setSelectedVariant(v);
                      setQty(1);
                    }}
                    className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition ${
                      selectedVariant?.id === v.id
                        ? "border-brand-gold bg-brand-sand text-brand-coffee"
                        : "border-brand-line bg-white hover:border-brand-border text-brand-ink"
                    }`}
                  >
                    {v.label} — {formatINR(v.salePrice)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock indicator */}
          <div className="mt-4">
            {stock <= 0 ? (
              <span className="text-xs font-semibold text-red-700 bg-red-50 px-3 py-1 rounded-full">
                Out of Stock
              </span>
            ) : stock <= 10 ? (
              <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-1 rounded-full">
                Only {stock} left in stock — order soon
              </span>
            ) : (
              <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> In stock & ready to dispatch from Coorg
              </span>
            )}
          </div>

          {/* Qty & Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="flex items-center border border-brand-line rounded-xl bg-brand-warm h-12 w-32 shrink-0 justify-between px-2">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-1.5 hover:text-brand-coffee"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(Math.max(1, stock), q + 1))}
                className="p-1.5 hover:text-brand-coffee"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => handleAdd(false)}
              disabled={stock <= 0 || adding}
              className="btn-gold flex-1 h-12 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" /> {adding ? "Adding..." : "Add to Cart"}
            </button>

            <button
              onClick={() => handleAdd(true)}
              disabled={stock <= 0 || adding}
              className="h-12 px-6 rounded-xl bg-brand-ink text-white hover:bg-brand-coffee transition text-sm font-bold disabled:opacity-50"
            >
              Buy Now
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className="h-12 w-12 rounded-xl border border-brand-line flex items-center justify-center hover:border-red-300 shrink-0"
            >
              <Heart className={`w-5 h-5 ${isSaved ? "fill-red-500 text-red-500" : "text-brand-muted"}`} />
            </button>
          </div>

          {/* Pincode Checker */}
          <div className="mt-6 rounded-2xl border border-brand-line bg-brand-warm p-4">
            <p className="text-xs font-bold text-brand-ink flex items-center gap-1.5 mb-2">
              <MapPin className="w-3.5 h-3.5 text-brand-gold" /> Check Delivery Availability
            </p>
            <form onSubmit={checkDelivery} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit pincode (e.g. 560001)"
                className="flex-1 h-9 px-3 rounded-lg border border-brand-border bg-white text-sm focus:outline-none focus:border-brand-gold"
              />
              <button
                type="submit"
                className="px-4 h-9 rounded-lg bg-brand-coffee text-white text-xs font-semibold hover:bg-brand-coffee-dark"
              >
                Check
              </button>
            </form>
            {deliveryInfo && <p className="text-xs font-medium text-brand-forest mt-2">{deliveryInfo}</p>}
          </div>

          {/* Mini Guarantees */}
          <div className="grid grid-cols-3 gap-3 mt-5 text-center text-xs">
            <div className="rounded-xl border border-brand-line p-3 bg-white">
              <Leaf className="w-4 h-4 text-brand-forest mx-auto mb-1" />
              <p className="font-semibold">100% Natural</p>
            </div>
            <div className="rounded-xl border border-brand-line p-3 bg-white">
              <Truck className="w-4 h-4 text-brand-gold-dark mx-auto mb-1" />
              <p className="font-semibold">Free above ₹999</p>
            </div>
            <div className="rounded-xl border border-brand-line p-3 bg-white">
              <ShieldCheck className="w-4 h-4 text-brand-coffee mx-auto mb-1" />
              <p className="font-semibold">Secure Checkout</p>
            </div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-brand-line bg-white p-6 space-y-4">
          <h2 className="font-display text-xl font-bold uppercase text-brand-ink">
            About This Product
          </h2>
          <p className="text-sm text-brand-text leading-relaxed">{product.description}</p>
          {product.origin && (
            <div className="pt-3 border-t border-brand-line">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-gold-dark">Origin</p>
              <p className="text-sm text-brand-text mt-1">{product.origin}</p>
            </div>
          )}
          {product.storageInstructions && (
            <div className="pt-3 border-t border-brand-line">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-gold-dark">
                Storage Instructions
              </p>
              <p className="text-sm text-brand-text mt-1">{product.storageInstructions}</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-brand-line bg-brand-warm p-6 space-y-4">
          <h2 className="font-display text-xl font-bold uppercase text-brand-ink">
            Ingredients & Benefits
          </h2>
          {product.ingredients && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-forest">Ingredients</p>
              <p className="text-sm text-brand-text mt-1">{product.ingredients}</p>
            </div>
          )}
          {product.benefits && (
            <div className="pt-3 border-t border-brand-line">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-forest">Key Benefits</p>
              <p className="text-sm text-brand-text mt-1">{product.benefits}</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-12 pt-10 border-t border-brand-line grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-bold uppercase text-brand-ink">
            Write a Review
          </h2>
          <form onSubmit={submitReview} className="mt-4 rounded-2xl border border-brand-line bg-brand-warm p-5 space-y-4">
            <div>
              <p className="text-xs font-semibold text-brand-muted mb-1.5">Your Rating</p>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRevRating(n)}
                    className="p-1"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        n <= revRating ? "fill-amber-400 text-amber-400" : "text-stone-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
              placeholder="Review headline (optional)"
              className="w-full h-10 px-3 rounded-xl border border-brand-line bg-white text-sm"
            />
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share your experience with this product..."
              className="w-full p-3 rounded-xl border border-brand-line bg-white text-sm"
            />
            <button
              type="submit"
              disabled={submittingRev}
              className="btn-gold w-full h-10 rounded-xl text-sm font-semibold"
            >
              {submittingRev ? "Submitting..." : "Post Review"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-brand-ink">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-brand-muted">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-brand-line bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] text-brand-muted">
                    {new Date(r.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
                {r.title && <p className="text-sm font-bold text-brand-ink mt-2">{r.title}</p>}
                <p className="text-sm text-brand-text mt-1">{r.comment}</p>
                <p className="text-xs text-brand-muted mt-2">
                  {r.authorName}
                  {r.isVerifiedPurchase && (
                    <span className="ml-2 text-emerald-700 font-semibold">• Verified Purchase</span>
                  )}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14 pt-10 border-t border-brand-line">
          <h2 className="font-display text-2xl font-bold uppercase text-brand-ink mb-6">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
