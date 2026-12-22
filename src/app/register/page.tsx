"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/components/StoreProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshAuth, refreshCart, toast } = useStore();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }
      await Promise.all([refreshAuth(), refreshCart()]);
      toast("Account created! Welcome to Coorg To Door.");
      router.push("/profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-brand-cream flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-brand-line shadow-card p-8">
        <div className="flex justify-center mb-5">
          <BrandLogo />
        </div>
        <h1 className="font-display text-2xl font-bold uppercase text-center text-brand-ink">
          Create Your Account
        </h1>
        <p className="text-xs text-center text-brand-muted mt-1">
          Join Coorg To Door for wild harvest drops & easy reordering
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brand-muted mb-1">Full Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Aarav Shetty"
              className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-muted mb-1">Email Address *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-muted mb-1">Phone (Optional)</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
              maxLength={10}
              placeholder="9845012345"
              className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-muted mb-1">Password *</label>
            <input
              required
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min. 6 characters"
              className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-gold w-full h-11 rounded-xl text-sm font-bold"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-xs text-brand-muted mt-6">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-brand-coffee hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
