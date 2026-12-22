"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, CheckCircle2, Circle } from "lucide-react";
import { formatINR, ORDER_STATUS_FLOW, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/lib/utils";

function TrackOrderInner() {
  const sp = useSearchParams();
  const initialOrder = sp.get("order") || "";
  const [orderInput, setOrderInput] = useState(initialOrder);
  const [order, setOrder] = useState<null | {
    orderNumber: string;
    status: string;
    paymentStatus: string;
    totalAmount: number;
    estimatedDelivery: string | null;
    trackingNote: string | null;
    deliveryCity: string;
    deliveryState: string;
    trackingHistoryParsed: Array<{ status: string; note: string; timestamp: string }>;
    items: Array<{ id: string; productName: string; quantity: number; lineTotal: number }>;
  }>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const lookup = async (num: string) => {
    const clean = num.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found");
      } else {
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder) lookup(initialOrder);
  }, [initialOrder]);

  const currentIdx = order ? ORDER_STATUS_FLOW.indexOf(order.status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="text-center mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
          Live Order Status
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase text-brand-ink mt-1">
          Track Your Order
        </h1>
        <p className="text-sm text-brand-muted mt-2">
          Enter your Order ID (e.g. <span className="font-mono font-semibold text-brand-coffee">CTD-261220-DEMO</span>)
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(orderInput);
        }}
        className="flex gap-2 max-w-xl mx-auto mb-8"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder="Enter Order ID"
            className="w-full h-12 pl-10 pr-4 rounded-xl border border-brand-border bg-white text-sm font-mono uppercase focus:outline-none focus:border-brand-gold"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-gold px-6 h-12 rounded-xl text-sm font-bold">
          {loading ? "Checking..." : "Track"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-800 px-4 py-3 text-sm text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="rounded-3xl border border-brand-line bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-brand-line">
            <div>
              <p className="text-xs text-brand-muted">Order Number</p>
              <p className="font-mono text-xl font-bold text-brand-coffee">{order.orderNumber}</p>
              <p className="text-xs text-brand-muted mt-0.5">
                Destination: {order.deliveryCity}, {order.deliveryState}
              </p>
            </div>
            <div className="text-right">
              <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${ORDER_STATUS_COLORS[order.status] || ""}`}>
                {ORDER_STATUS_LABELS[order.status] || order.status}
              </span>
              <p className="text-sm font-bold text-brand-ink mt-1.5">{formatINR(order.totalAmount)}</p>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {ORDER_STATUS_FLOW.map((step, idx) => {
              const done = currentIdx >= idx;
              return (
                <div key={step} className="flex flex-col items-center text-center">
                  {done ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 mb-1.5" />
                  ) : (
                    <Circle className="w-6 h-6 text-stone-300 mb-1.5" />
                  )}
                  <span className={`text-[11px] font-semibold ${done ? "text-brand-ink" : "text-brand-muted"}`}>
                    {ORDER_STATUS_LABELS[step]}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Timeline History */}
          {order.trackingHistoryParsed.length > 0 && (
            <div className="pt-4 border-t border-brand-line">
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-3">
                Updates History
              </h3>
              <div className="space-y-3">
                {[...order.trackingHistoryParsed].reverse().map((h, i) => (
                  <div key={i} className="flex items-start justify-between gap-4 text-sm">
                    <div>
                      <p className="font-semibold text-brand-ink">
                        {ORDER_STATUS_LABELS[h.status] || h.status}
                      </p>
                      <p className="text-xs text-brand-muted">{h.note}</p>
                    </div>
                    <span className="text-[11px] text-brand-muted shrink-0">
                      {new Date(h.timestamp).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="pt-4 border-t border-brand-line space-y-2 text-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2">
              Items in this Order
            </h3>
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span>
                  {item.productName} × {item.quantity}
                </span>
                <span className="font-semibold">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-brand-muted">Loading...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
