"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ArrowRight } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatINR, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/lib/utils";

interface OrderRow {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  items: Array<{ id: string; productName: string; quantity: number; lineTotal: number }>;
}

export default function OrdersPage() {
  const { user, authLoading } = useStore();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders || []))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || loading) {
    return <div className="py-20 text-center text-sm text-brand-muted">Loading orders...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold uppercase text-brand-ink">Sign In Required</h1>
        <Link href="/login" className="btn-gold inline-block mt-6 px-6 py-2.5 rounded-xl text-sm font-semibold">
          Sign In to View Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display text-3xl font-bold uppercase text-brand-ink mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-brand-line bg-brand-cream p-12 text-center">
          <Package className="w-10 h-10 text-brand-gold mx-auto mb-3" />
          <p className="font-bold text-brand-ink">No orders placed yet</p>
          <Link href="/products" className="btn-gold inline-block mt-4 px-6 py-2.5 rounded-xl text-sm font-semibold">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-2xl border border-brand-line bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-brand-line">
                <div>
                  <p className="font-mono text-base font-bold text-brand-coffee">{o.orderNumber}</p>
                  <p className="text-xs text-brand-muted">
                    Placed on {new Date(o.createdAt).toLocaleDateString("en-IN")} • {o.paymentMethod} ({o.paymentStatus})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${ORDER_STATUS_COLORS[o.status] || ""}`}>
                    {ORDER_STATUS_LABELS[o.status] || o.status}
                  </span>
                  <span className="text-base font-bold text-brand-ink">{formatINR(o.totalAmount)}</span>
                </div>
              </div>
              <div className="py-3 text-sm text-brand-text space-y-1">
                {o.items.map((item) => (
                  <p key={item.id}>
                    {item.productName} × {item.quantity}{" "}
                    <span className="text-brand-muted">({formatINR(item.lineTotal)})</span>
                  </p>
                ))}
              </div>
              <div className="pt-3 border-t border-brand-line flex gap-4 text-xs font-semibold">
                <Link href={`/track-order?order=${o.orderNumber}`} className="text-brand-coffee hover:underline flex items-center gap-1">
                  Track Order <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link href={`/order-confirmation/${o.orderNumber}`} className="text-brand-gold-dark hover:underline">
                  View Invoice
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
