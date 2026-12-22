"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Printer, Package } from "lucide-react";
import { formatINR, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/lib/utils";

interface OrderDetail {
  orderNumber: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryPincode: string;
  shippingAddressParsed: { line1?: string; line2?: string; city?: string; state?: string; pincode?: string };
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  estimatedDelivery: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variantLabel: string | null;
    sku: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
}

export default function OrderConfirmationPage() {
  const params = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${params.orderNumber}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setOrder(d?.order || null))
      .finally(() => setLoading(false));
  }, [params.orderNumber]);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-brand-muted">Loading order details...</div>;
  }
  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold uppercase text-brand-ink">Order Not Found</h1>
        <Link href="/" className="btn-gold inline-block mt-6 px-6 py-2.5 rounded-xl text-sm font-semibold">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="rounded-3xl border border-brand-line bg-white p-6 sm:p-10 shadow-card">
        <div className="text-center pb-6 border-b border-brand-line">
          <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-3" />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
            Thank You For Your Order
          </p>
          <h1 className="font-display text-3xl font-bold uppercase text-brand-ink mt-1">
            Order Confirmed!
          </h1>
          <p className="text-sm text-brand-muted mt-2">
            Order ID: <span className="font-mono font-bold text-brand-coffee">{order.orderNumber}</span> • Invoice:{" "}
            <span className="font-mono">{order.invoiceNumber}</span>
          </p>
          <div className="mt-3 flex justify-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${ORDER_STATUS_COLORS[order.status] || ""}`}>
              {ORDER_STATUS_LABELS[order.status] || order.status}
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-brand-sand border-brand-border text-brand-coffee">
              Payment: {order.paymentStatus} ({order.paymentMethod})
            </span>
          </div>
        </div>

        {/* Shipping & Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-brand-line text-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
              Delivering To
            </p>
            <p className="font-bold text-brand-ink">{order.customerName}</p>
            <p className="text-brand-text">{order.shippingAddressParsed?.line1}</p>
            {order.shippingAddressParsed?.line2 && (
              <p className="text-brand-text">{order.shippingAddressParsed.line2}</p>
            )}
            <p className="text-brand-text">
              {order.deliveryCity}, {order.deliveryState} — {order.deliveryPincode}
            </p>
            <p className="text-brand-muted mt-1">{order.customerPhone}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
              Estimated Delivery
            </p>
            <p className="font-bold text-brand-forest">{order.estimatedDelivery || "3-5 business days"}</p>
            <p className="text-xs text-brand-muted mt-2">Confirmation email sent to:</p>
            <p className="text-brand-text">{order.customerEmail}</p>
          </div>
        </div>

        {/* Items */}
        <div className="py-6 border-b border-brand-line space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">Order Items</p>
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between items-center text-sm">
              <div>
                <p className="font-semibold text-brand-ink">{item.productName}</p>
                <p className="text-xs text-brand-muted">
                  {item.variantLabel} • Qty: {item.quantity} • SKU: {item.sku}
                </p>
              </div>
              <span className="font-semibold">{formatINR(item.lineTotal)}</span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="py-5 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-brand-muted">Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span>-{formatINR(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-brand-muted">Delivery</span>
            <span>{order.deliveryCharge === 0 ? "FREE" : formatINR(order.deliveryCharge)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-brand-ink pt-2 border-t border-brand-line">
            <span>Total Paid / Payable</span>
            <span>{formatINR(order.totalAmount)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 flex flex-wrap gap-3 justify-center no-print">
          <button
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-xl border border-brand-line text-sm font-semibold flex items-center gap-2 hover:bg-brand-cream"
          >
            <Printer className="w-4 h-4" /> Print Invoice
          </button>
          <Link
            href={`/track-order?order=${order.orderNumber}`}
            className="px-5 py-2.5 rounded-xl bg-brand-coffee text-white text-sm font-semibold flex items-center gap-2"
          >
            <Package className="w-4 h-4" /> Track Order
          </Link>
          <Link href="/products" className="btn-gold px-5 py-2.5 rounded-xl text-sm font-semibold">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
