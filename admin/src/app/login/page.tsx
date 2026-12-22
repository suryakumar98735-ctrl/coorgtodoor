"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/components/StoreProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { refreshAuth, toast } = useStore();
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
      if (data.user.role !== "ADMIN" && data.user.role !== "SUPER_ADMIN") {
        await fetch("/api/auth/logout", { method: "POST" });
        setError("Access denied. Only ADMIN and SUPER_ADMIN accounts may sign in here.");
        return;
      }
      await refreshAuth();
      toast(`Welcome, ${data.user.name}`);
      router.replace("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-brand-line shadow-card p-8">
        <div className="flex flex-col items-center mb-5 gap-2">
          <BrandLogo />
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-sand border border-brand-border text-[10px] font-bold uppercase tracking-widest text-brand-coffee">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-gold" /> Administrator Sign In
          </span>
        </div>

        <h1 className="font-display text-2xl font-bold uppercase text-center text-brand-ink">
          Coorg To Door Admin
        </h1>
        <p className="text-xs text-center text-brand-muted mt-1">
          Authorized personnel only • Protected by RBAC
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brand-muted mb-1">Admin Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@coorgtodoor.in"
              className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-muted mb-1">Password</label>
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
            {loading ? "Signing in..." : "Sign In to Admin Portal"}
          </button>
        </form>
      </div>
    </div>
  );
}
