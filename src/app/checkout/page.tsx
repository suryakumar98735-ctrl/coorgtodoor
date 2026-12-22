"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, CreditCard, Smartphone, Landmark, Banknote, Lock, X } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatINR } from "@/lib/utils";

interface TestPaymentModal {
  orderNumber: string;
  amount: number;
  razorpayOrderId: string;
  testPaymentId: string;
  testSignature: string;
  method: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart, deliveryCity, refreshCart, toast } = useStore();

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    line1: "",
    line2: "",
    city: deliveryCity.city || "Bengaluru",
    state: deliveryCity.state || "Karnataka",
    pincode: deliveryCity.pincode || "560001",
    paymentMethod: "RAZORPAY" as "RAZORPAY" | "UPI" | "CARD" | "NETBANKING" | "COD",
    couponCode: "",
    notes: "",
  });

  const [discount, setDiscount] = useState(0);
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const [deliveryFee, setDeliveryFee] = useState(cart.deliveryCharge);
  const [submitting, setSubmitting] = useState(false);
  const [testModal, setTestModal] = useState<TestPaymentModal | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name,
        customerEmail: prev.customerEmail || user.email,
        customerPhone: prev.customerPhone || user.phone || "",
      }));
    }
    try {
      const savedCoupon = localStorage.getItem("ctd_applied_coupon");
      if (savedCoupon) {
        setForm((prev) => ({ ...prev, couponCode: savedCoupon }));
      }
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    const fee = cart.subtotal - discount >= 999 ? 0 : cart.subtotal === 0 ? 0 : 60;
    setDeliveryFee(fee);
  }, [cart.subtotal, discount]);

  const validatePincode = async (pin: string) => {
    if (pin.length !== 6) {
      setPincodeStatus(null);
      return;
    }
    const res = await fetch(`/api/delivery/check?pincode=${pin}`);
    const data = await res.json();
    if (res.ok && data.serviceable) {
      setPincodeStatus(`✓ ${data.message}`);
      const loc = data.location;
      if (loc.city && loc.city !== "India") {
        setForm((prev) => ({ ...prev, city: loc.city, state: loc.state || prev.state }));
      }
      setDeliveryFee(cart.subtotal - discount >= (loc.freeAboveAmount ?? 999) ? 0 : loc.deliveryFee);
    } else {
      setPincodeStatus(data.error || "Not serviceable");
    }
  };

  const applyCoupon = async () => {
    if (!form.couponCode.trim()) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: form.couponCode.trim(), subtotal: cart.subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Invalid coupon", "error");
      setDiscount(0);
    } else {
      setDiscount(data.discountAmount);
      toast(`Coupon applied! Saved ${formatINR(data.discountAmount)}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.items.length === 0) {
      toast("Your cart is empty", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Checkout failed", "error");
        return;
      }

      localStorage.removeItem("ctd_applied_coupon");

      if (!data.requiresPayment) {
        await refreshCart();
        router.push(`/order-confirmation/${data.order.orderNumber}`);
        return;
      }

      // Razorpay flow: open simulated test modal when keys are unset
      if (data.razorpay?.simulated) {
        setTestModal({
          orderNumber: data.order.orderNumber,
          amount: data.order.totalAmount,
          razorpayOrderId: data.razorpay.orderId,
          testPaymentId: data.razorpay.testPaymentId,
          testSignature: data.razorpay.testSignature,
          method: form.paymentMethod,
        });
      } else {
        // Real Razorpay Checkout script integration when RAZORPAY_KEY_ID is set
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => {
          const rzp = new (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay({
            key: data.razorpay.keyId,
            amount: data.razorpay.amount,
            currency: data.razorpay.currency,
            name: "Coorg To Door",
            description: `Order ${data.order.orderNumber}`,
            order_id: data.razorpay.orderId,
            prefill: {
              name: form.customerName,
              email: form.customerEmail,
              contact: form.customerPhone,
            },
            theme: { color: "#b77d37" },
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              const verifyRes = await fetch("/api/payments/razorpay/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderNumber: data.order.orderNumber,
                  ...response,
                  method: form.paymentMethod,
                }),
              });
              if (verifyRes.ok) {
                await refreshCart();
                router.push(`/order-confirmation/${data.order.orderNumber}`);
              } else {
                toast("Payment verification failed", "error");
              }
            },
          });
          rzp.open();
        };
        document.body.appendChild(script);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const confirmTestPayment = async (simulateSuccess: boolean) => {
    if (!testModal) return;
    setVerifying(true);
    try {
      const res = await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: testModal.orderNumber,
          razorpay_order_id: testModal.razorpayOrderId,
          razorpay_payment_id: testModal.testPaymentId,
          razorpay_signature: simulateSuccess ? testModal.testSignature : "INVALID_SIGNATURE",
          method: testModal.method,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Payment failed. Order not marked paid.", "error");
        setTestModal(null);
        return;
      }
      setTestModal(null);
      await refreshCart();
      toast("Payment verified & order confirmed!");
      router.push(`/order-confirmation/${testModal.orderNumber}`);
    } finally {
      setVerifying(false);
    }
  };

  const totalPayable = Math.max(0, cart.subtotal - discount + deliveryFee);

  if (cart.items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold uppercase text-brand-ink">No Items to Checkout</h1>
        <p className="text-sm text-brand-muted mt-2">Add products to your cart first.</p>
        <Link href="/products" className="btn-gold inline-block mt-6 px-6 py-3 rounded-xl text-sm font-semibold">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase text-brand-ink mb-6">
        Checkout
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-brand-line bg-white p-6 space-y-4">
            <h2 className="text-base font-bold text-brand-ink uppercase tracking-wider">
              1. Customer & Delivery Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-muted mb-1">Full Name *</label>
                <input
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-muted mb-1">Phone Number *</label>
                <input
                  required
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brand-muted mb-1">Email Address *</label>
                <input
                  required
                  type="email"
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brand-muted mb-1">Street Address *</label>
                <input
                  required
                  value={form.line1}
                  onChange={(e) => setForm({ ...form, line1: e.target.value })}
                  placeholder="House / Flat No., Street, Area"
                  className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brand-muted mb-1">Landmark (Optional)</label>
                <input
                  value={form.line2}
                  onChange={(e) => setForm({ ...form, line2: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-muted mb-1">Pincode *</label>
                <input
                  required
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setForm({ ...form, pincode: val });
                    validatePincode(val);
                  }}
                  className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
                />
                {pincodeStatus && <p className="text-[11px] text-emerald-700 font-medium mt-1">{pincodeStatus}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-muted mb-1">City *</label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brand-muted mb-1">State *</label>
                <input
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border border-brand-line bg-white p-6 space-y-4">
            <h2 className="text-base font-bold text-brand-ink uppercase tracking-wider">
              2. Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: "RAZORPAY", label: "Razorpay (All Methods)", sub: "UPI, Cards, Wallets & Net Banking", icon: ShieldCheck },
                { id: "UPI", label: "UPI", sub: "GPay, PhonePe, Paytm, BHIM", icon: Smartphone },
                { id: "CARD", label: "Credit / Debit Card", sub: "Visa, Mastercard, RuPay", icon: CreditCard },
                { id: "NETBANKING", label: "Net Banking", sub: "All major Indian banks", icon: Landmark },
                { id: "COD", label: "Cash on Delivery", sub: "Pay when delivered", icon: Banknote },
              ].map((m) => {
                const Icon = m.icon;
                const active = form.paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setForm({ ...form, paymentMethod: m.id as typeof form.paymentMethod })
                    }
                    className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition ${
                      active
                        ? "border-brand-gold bg-brand-sand"
                        : "border-brand-line hover:border-brand-border"
                    }`}
                  >
                    <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${active ? "text-brand-coffee" : "text-brand-muted"}`} />
                    <div>
                      <p className="text-sm font-bold text-brand-ink">{m.label}</p>
                      <p className="text-xs text-brand-muted">{m.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-brand-line bg-brand-warm p-6 sticky top-28 space-y-4">
            <h2 className="font-display text-xl font-bold uppercase text-brand-ink pb-2 border-b border-brand-line">
              Order Summary
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <img
                    src={item.imageUrl || "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=200&q=80"}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover border border-brand-line shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-brand-ink truncate">{item.name}</p>
                    <p className="text-xs text-brand-muted">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-brand-ink">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2 border-t border-brand-line">
              <input
                value={form.couponCode}
                onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })}
                placeholder="Coupon code (WILD10)"
                className="flex-1 h-9 px-3 rounded-lg border border-brand-border bg-white text-xs uppercase"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="px-4 h-9 rounded-lg bg-brand-coffee text-white text-xs font-semibold"
              >
                Apply
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t border-brand-line text-sm">
              <div className="flex justify-between">
                <span className="text-brand-text">Subtotal</span>
                <span className="font-semibold">{formatINR(cart.subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-semibold">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-brand-text">Delivery</span>
                <span className="font-semibold">{deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-brand-ink pt-2 border-t border-brand-line">
                <span>Total</span>
                <span>{formatINR(totalPayable)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold w-full h-12 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {submitting
                ? "Processing..."
                : form.paymentMethod === "COD"
                ? `Place COD Order (${formatINR(totalPayable)})`
                : `Pay Securely ${formatINR(totalPayable)}`}
            </button>
            <p className="text-[11px] text-center text-brand-muted">
              Server-verified payment protection • Razorpay Test Mode Ready
            </p>
          </div>
        </div>
      </form>

      {/* Razorpay Test Mode Modal (when RAZORPAY_KEY_ID is not yet set in .env) */}
      {testModal && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-popover border border-brand-line">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-brand-gold-dark">
                  Razorpay Test Mode
                </p>
                <h3 className="text-lg font-bold text-brand-ink">Complete Test Payment</h3>
              </div>
              <button onClick={() => setTestModal(null)} className="p-1 hover:bg-brand-cream rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-xl bg-brand-cream border border-brand-line p-4 text-sm space-y-1.5 mb-4">
              <div className="flex justify-between">
                <span className="text-brand-muted">Order ID</span>
                <span className="font-mono font-semibold">{testModal.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Gateway Ref</span>
                <span className="font-mono text-xs">{testModal.razorpayOrderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Method</span>
                <span className="font-semibold">{testModal.method}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-brand-line text-base font-bold">
                <span>Amount</span>
                <span>{formatINR(testModal.amount)}</span>
              </div>
            </div>
            <p className="text-xs text-brand-muted mb-4">
              No live Razorpay keys are set in <code>.env</code> yet. Simulate a payment result below to test server-side HMAC signature verification.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                disabled={verifying}
                onClick={() => confirmTestPayment(false)}
                className="h-11 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100"
              >
                Simulate Failure
              </button>
              <button
                disabled={verifying}
                onClick={() => confirmTestPayment(true)}
                className="btn-gold h-11 rounded-xl text-sm font-bold"
              >
                {verifying ? "Verifying..." : "Simulate Success"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
