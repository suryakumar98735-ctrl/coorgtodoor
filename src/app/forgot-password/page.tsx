"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    setPreviewUrl(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMsg(data.message || data.error);
      if (data.resetPreviewUrl) setPreviewUrl(data.resetPreviewUrl);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] bg-brand-cream flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-brand-line shadow-card p-8">
        <div className="flex justify-center mb-5"><BrandLogo /></div>
        <h1 className="font-display text-2xl font-bold uppercase text-center text-brand-ink">
          Forgot Password
        </h1>
        <p className="text-xs text-center text-brand-muted mt-1">
          Enter your email and we&apos;ll send a secure reset link.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm focus:outline-none focus:border-brand-gold"
          />
          <button type="submit" disabled={loading} className="btn-gold w-full h-11 rounded-xl text-sm font-bold">
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        {msg && (
          <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
            {msg}
            {previewUrl && (
              <div className="mt-2 pt-2 border-t border-emerald-200">
                <p className="font-semibold">Local Dev Preview Link:</p>
                <a href={previewUrl} className="underline break-all">{previewUrl}</a>
              </div>
            )}
          </div>
        )}

        <p className="text-center text-xs text-brand-muted mt-6">
          <Link href="/login" className="font-semibold text-brand-coffee hover:underline">
            ← Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
