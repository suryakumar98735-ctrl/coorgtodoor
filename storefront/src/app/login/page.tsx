"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/components/StoreProvider";

export default function LoginPage() {
  const router = useRouter();
  const { refreshAuth, refreshCart, refreshWishlist, toast } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      await Promise.all([refreshAuth(), refreshCart(), refreshWishlist()]);
      toast(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      if (data.user.role === "ADMIN" || data.user.role === "SUPER_ADMIN") {
        window.location.href = process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001";
      } else {
        router.push("/");
      }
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
          Sign In to Your Account
        </h1>
        <p className="text-xs text-center text-brand-muted mt-1">
          Track orders, save favourites & checkout faster
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brand-muted mb-1">Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-brand-muted">Password</label>
              <Link href="/forgot-password" className="text-xs font-semibold text-brand-gold-dark hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-gold w-full h-11 rounded-xl text-sm font-bold"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-brand-muted mt-6">
          New to Coorg To Door?{" "}
          <Link href="/register" className="font-bold text-brand-coffee hover:underline">
            Create an account
          </Link>
        </p>
        {/*
        <div className="mt-6 pt-5 border-t border-brand-line text-[11px] text-brand-muted space-y-1 bg-brand-warm p-3 rounded-xl">
          <p className="font-bold text-brand-ink">Demo Test Accounts (Local Dev):</p>
          <p>Customer: <code>customer@coorgtodoor.in</code> / <code>Customer@2026</code></p>
          <p>Admin: <code>admin@coorgtodoor.in</code> / <code>Admin@Coorg2026</code></p>
        </div>
        */}
      </div>
    </div>
  );
}
