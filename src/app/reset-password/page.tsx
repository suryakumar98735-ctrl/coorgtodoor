"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";

function ResetForm() {
  const sp = useSearchParams();
  const router = useRouter();
  const token = sp.get("token") || "";
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) setErr(data.error || "Reset failed");
      else {
        setMsg(data.message);
        setTimeout(() => router.push("/login"), 1500);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] bg-brand-cream flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-brand-line shadow-card p-8">
        <div className="flex justify-center mb-5"><BrandLogo /></div>
        <h1 className="font-display text-2xl font-bold uppercase text-center text-brand-ink">
          Set New Password
        </h1>
        {err && <p className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">{err}</p>}
        {msg && <p className="mt-4 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-xl">{msg}</p>}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            required
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min. 6 characters)"
            className="w-full h-11 px-3.5 rounded-xl border border-brand-line text-sm"
          />
          <button type="submit" disabled={loading || !token} className="btn-gold w-full h-11 rounded-xl text-sm font-bold">
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
        <p className="text-center text-xs text-brand-muted mt-6">
          <Link href="/login" className="font-semibold text-brand-coffee hover:underline">← Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-brand-muted">Loading...</div>}>
      <ResetForm />
    </Suspense>
  );
}
