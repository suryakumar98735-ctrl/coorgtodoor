"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Instagram, Facebook, Youtube } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

interface FooterProps {
  settings: Record<string, string>;
  categories: Array<{ id: string; name: string; slug: string }>;
}

export function Footer({ settings, categories }: FooterProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", msg: data.error || "Subscription failed" });
      } else {
        setStatus({ type: "ok", msg: data.message });
        setEmail("");
      }
    } catch {
      setStatus({ type: "err", msg: "Network error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-brand-dark text-stone-200 mt-16 no-print">
      {/* Newsletter Bar */}
      <div className="border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-center lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold-light">
              From Our Forest To Your Inbox
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1">
              Get seasonal harvest drops & 10% off your first order
            </h3>
          </div>
          <form onSubmit={subscribe} className="w-full max-w-md">
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 h-11 px-4 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-stone-400 focus:outline-none focus:border-brand-gold-light"
              />
              <button
                type="submit"
                disabled={loading}
                className="btn-gold h-11 px-5 rounded-xl text-sm font-semibold shrink-0"
              >
                {loading ? "Joining..." : "Subscribe"}
              </button>
            </div>
            {status && (
              <p
                className={`text-xs mt-2 ${
                  status.type === "ok" ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {status.msg}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Main Columns */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <BrandLogo dark logoUrl={settings.logo_url} />
          <p className="text-sm text-stone-400 mt-4 leading-relaxed">
            Handpicked wild coffee, forest honey, bold spices, herbs, and natural superfoods sourced
            responsibly from the misty Western Ghats of Coorg (Kodagu), Karnataka.
          </p>
          <div className="flex items-center gap-3 mt-5">
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-brand-gold flex items-center justify-center transition"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {settings.facebook_url && (
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-brand-gold flex items-center justify-center transition"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
            )}
            {settings.youtube_url && (
              <a
                href={settings.youtube_url}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-brand-gold flex items-center justify-center transition"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        <div>
          <h4 className="font-display text-base font-semibold tracking-wider uppercase text-brand-gold-light mb-4">
            Shop Categories
          </h4>
          <ul className="space-y-2 text-sm text-stone-400">
            {categories.slice(0, 7).map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className="hover:text-white transition">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className="text-brand-gold-light hover:underline">
                View All Products →
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-base font-semibold tracking-wider uppercase text-brand-gold-light mb-4">
            Customer Care
          </h4>
          <ul className="space-y-2 text-sm text-stone-400">
            <li><Link href="/about" className="hover:text-white transition">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white transition">Contact Us</Link></li>
            <li><Link href="/track-order" className="hover:text-white transition">Track Your Order</Link></li>
            <li><Link href="/faq" className="hover:text-white transition">FAQ</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white transition">Terms & Conditions</Link></li>
            <li><Link href="/returns" className="hover:text-white transition">Return & Refund Policy</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-base font-semibold tracking-wider uppercase text-brand-gold-light mb-4">
            Get in Touch
          </h4>
          <ul className="space-y-3 text-sm text-stone-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
              <span>{settings.contact_address || "Estate Road, Madikeri, Kodagu, Karnataka 571201"}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-brand-gold shrink-0" />
              <span>{settings.contact_phone || "+91 98450 22334"}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-brand-gold shrink-0" />
              <span>{settings.contact_email || "hello@coorgtodoor.in"}</span>
            </li>
          </ul>
          <div className="mt-5 p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-stone-400">
            <p className="font-semibold text-white mb-1">100% Secure Payments</p>
            UPI • Cards • Net Banking • Razorpay • COD
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Coorg To Door — Wild Products. All rights reserved.</p>
          <p>Handpicked from the Western Ghats of Kodagu, India.</p>
        </div>
      </div>
    </footer>
  );
}
