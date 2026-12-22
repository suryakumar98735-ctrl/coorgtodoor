"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) setErr(data.error || "Failed to send message");
      else setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">Contact Us</p>
        <h1 className="font-display text-4xl font-bold uppercase text-brand-ink">
          We&apos;d Love to Hear From You
        </h1>
        <p className="text-sm text-brand-text leading-relaxed">
          Questions about an order, corporate gift hampers, wholesale estate coffee, or custom sourcing?
          Reach out and our Kodagu team will reply within 24 hours.
        </p>
        <div className="space-y-4 pt-3 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
            <span>Estate Road, Madikeri, Kodagu (Coorg), Karnataka 571201</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-brand-gold shrink-0" />
            <span>+91 98450 22334</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-brand-gold shrink-0" />
            <span>hello@coorgtodoor.in</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        {sent ? (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-10 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            <h2 className="font-display text-2xl font-bold text-emerald-900 uppercase">Message Sent!</h2>
            <p className="text-sm text-emerald-800 mt-1">
              Thank you for contacting Coorg To Door. We&apos;ll get back to you soon.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-3xl border border-brand-line bg-brand-warm p-6 sm:p-8 space-y-4">
            {err && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">{err}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder="Your Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11 px-3.5 rounded-xl border border-brand-line bg-white text-sm" />
              <input required type="email" placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-11 px-3.5 rounded-xl border border-brand-line bg-white text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input placeholder="Phone (Optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-11 px-3.5 rounded-xl border border-brand-line bg-white text-sm" />
              <input required placeholder="Subject *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="h-11 px-3.5 rounded-xl border border-brand-line bg-white text-sm" />
            </div>
            <textarea required rows={5} placeholder="Your message *" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full p-3.5 rounded-xl border border-brand-line bg-white text-sm" />
            <button type="submit" disabled={loading} className="btn-gold w-full h-11 rounded-xl text-sm font-bold">
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
