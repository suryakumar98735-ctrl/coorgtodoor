"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";

export default function WishlistPage() {
  const { user, authLoading, wishlistIds } = useStore();
  const [items, setItems] = useState<Array<{ id: string; product: ProductCardData }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  }, [user, wishlistIds]);

  if (authLoading || loading) {
    return <div className="py-20 text-center text-sm text-brand-muted">Loading wishlist...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <Heart className="w-10 h-10 text-brand-gold mx-auto mb-3" />
        <h1 className="font-display text-3xl font-bold uppercase text-brand-ink">Your Wishlist</h1>
        <p className="text-sm text-brand-muted mt-2">Sign in to view your saved wild products.</p>
        <Link href="/login" className="btn-gold inline-block mt-6 px-6 py-2.5 rounded-xl text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display text-3xl font-bold uppercase text-brand-ink mb-6">
        Saved Wishlist ({items.length})
      </h1>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-brand-line bg-brand-cream p-12 text-center">
          <p className="font-semibold text-brand-ink">No saved items yet.</p>
          <Link href="/products" className="btn-gold inline-block mt-4 px-6 py-2.5 rounded-xl text-sm font-semibold">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {items.map((w) => (
            <ProductCard key={w.id} product={w.product} />
          ))}
        </div>
      )}
    </div>
  );
}
