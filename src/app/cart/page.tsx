"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight, Truck } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatINR } from "@/lib/utils";

export default function CartPage() {
  const { cart, updateCartQty, removeCartItem, toast } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number; description: string } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const applyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCheckingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cart.subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Invalid coupon", "error");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({
          code: data.coupon.code,
          discountAmount: data.discountAmount,
          description: data.coupon.description || "",
        });
        localStorage.setItem("ctd_applied_coupon", data.coupon.code);
        toast(`Coupon ${data.coupon.code} applied! Saved ${formatINR(data.discountAmount)}`);
      }
    } finally {
      setCheckingCoupon(false);
    }
  };

  const discount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const finalDelivery = cart.subtotal - discount >= 999 ? 0 : cart.subtotal === 0 ? 0 : 60;
  const grandTotal = Math.max(0, cart.subtotal - discount + finalDelivery);

  if (cart.items.length === 0) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-brand-cream border border-brand-line flex items-center justify-center mx-auto mb-5">
          <ShoppingBag className="w-9 h-9 text-brand-gold" />
        </div>
        <h1 className="font-display text-3xl font-bold text-brand-ink uppercase">
          Your Cart Is Empty
        </h1>
        <p className="text-sm text-brand-muted mt-2 max-w-md mx-auto">
          Add a little Coorg goodness—wild coffee, forest honey, bold pepper, or artisan gift hampers—to get started.
        </p>
        <Link
          href="/products"
          className="btn-gold inline-flex items-center gap-2 mt-6 px-7 py-3 rounded-xl text-sm font-semibold"
        >
          Start Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-ink uppercase mb-2">
        Shopping Cart ({cart.itemCount})
      </h1>

      {cart.amountForFreeShipping > 0 ? (
        <div className="mb-6 rounded-xl bg-brand-sand border border-brand-border px-4 py-2.5 text-sm text-brand-coffee flex items-center gap-2">
          <Truck className="w-4 h-4 text-brand-gold shrink-0" />
          Add <span className="font-bold">{formatINR(cart.amountForFreeShipping)}</span> more to unlock{" "}
          <span className="font-bold">FREE doorstep delivery</span>!
        </div>
      ) : (
        <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-800 flex items-center gap-2 font-medium">
          <Truck className="w-4 h-4 shrink-0" />
          You unlocked FREE delivery on this order!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Items */}
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-brand-line bg-white p-4 sm:p-5 flex gap-4 items-center"
            >
              <Link href={`/products/${item.slug}`} className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-brand-cream shrink-0 border border-brand-line">
                <img
                  src={item.imageUrl || "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=400&q=80"}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-brand-gold-dark">
                  {item.categoryName}
                </p>
                <Link
                  href={`/products/${item.slug}`}
                  className="text-sm sm:text-base font-bold text-brand-ink hover:text-brand-coffee line-clamp-1"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-brand-muted">{item.variantLabel}</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-sm font-bold text-brand-ink">{formatINR(item.unitPrice)}</span>
                  {item.regularPrice > item.unitPrice && (
                    <span className="text-xs text-brand-muted line-through">
                      {formatINR(item.regularPrice)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-3">
                <div className="flex items-center border border-brand-line rounded-xl bg-brand-warm h-9 px-1">
                  <button
                    onClick={() => (item.quantity > 1 ? updateCartQty(item.id, item.quantity - 1) : removeCartItem(item.id))}
                    className="p-1.5 hover:text-brand-coffee"
                    aria-label="Decrease"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateCartQty(item.id, item.quantity + 1)}
                    className="p-1.5 hover:text-brand-coffee"
                    aria-label="Increase"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-brand-coffee">
                    {formatINR(item.lineTotal)}
                  </span>
                  <button
                    onClick={() => removeCartItem(item.id)}
                    className="text-brand-muted hover:text-red-600 p-1"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-brand-line bg-brand-warm p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-ink flex items-center gap-1.5 mb-3">
              <Tag className="w-4 h-4 text-brand-gold" /> Apply Coupon Code
            </h2>
            <form onSubmit={applyCoupon} className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="e.g. WILD10"
                className="flex-1 h-10 px-3 rounded-xl border border-brand-border bg-white text-sm uppercase"
              />
              <button
                type="submit"
                disabled={checkingCoupon}
                className="px-4 h-10 rounded-xl bg-brand-coffee text-white text-xs font-semibold hover:bg-brand-coffee-dark"
              >
                Apply
              </button>
            </form>
            <p className="text-[11px] text-brand-muted mt-2">
              Try: <span className="font-semibold text-brand-coffee">WILD10</span> or{" "}
              <span className="font-semibold text-brand-coffee">COORG150</span>
            </p>
            {appliedCoupon && (
              <p className="text-xs font-semibold text-emerald-700 mt-2">
                ✓ {appliedCoupon.code} applied (-{formatINR(appliedCoupon.discountAmount)})
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-brand-line bg-white p-6 space-y-3">
            <h2 className="font-display text-xl font-bold uppercase text-brand-ink pb-2 border-b border-brand-line">
              Order Summary
            </h2>
            <div className="flex justify-between text-sm text-brand-text">
              <span>Subtotal</span>
              <span className="font-semibold">{formatINR(cart.subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-emerald-700">
                <span>Coupon Discount</span>
                <span className="font-semibold">-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-brand-text">
              <span>Delivery</span>
              <span className="font-semibold">
                {finalDelivery === 0 ? "FREE" : formatINR(finalDelivery)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-brand-ink pt-3 border-t border-brand-line">
              <span>Total Payable</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
            <Link
              href="/checkout"
              className="btn-gold w-full h-12 rounded-xl text-sm font-bold flex items-center justify-center gap-2 mt-4"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/products"
              className="block text-center text-xs font-semibold text-brand-muted hover:text-brand-coffee pt-2"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
