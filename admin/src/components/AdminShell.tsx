"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, LogOut, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { AdminDashboardClient } from "./AdminDashboardClient";
import { useStore } from "./StoreProvider";

export function AdminShell() {
  const router = useRouter();
  const { user, authLoading, logout } = useStore();
  const storefrontUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000";

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-brand-muted">
        Verifying administrator session...
      </div>
    );
  }

  if (!user) return null;

  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-brand-line p-8 text-center shadow-card">
          <h1 className="font-display text-3xl font-bold uppercase text-red-700">Access Denied</h1>
          <p className="text-sm text-brand-muted mt-2">
            Your account (<strong>{user.email}</strong>) has role <strong>{user.role}</strong>.
            Only ADMIN and SUPER_ADMIN accounts can access this portal.
          </p>
          <div className="flex justify-center gap-3 mt-6">
            <a
              href={storefrontUrl}
              className="px-4 py-2.5 rounded-xl border border-brand-line text-sm font-semibold"
            >
              Go to Storefront
            </a>
            <button
              onClick={async () => {
                await logout();
                router.replace("/login");
              }}
              className="btn-gold px-4 py-2.5 rounded-xl text-sm font-semibold"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 bg-white border-b border-brand-line">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo compact />
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-sand border border-brand-border text-[10px] font-bold uppercase tracking-widest text-brand-coffee">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-gold" /> Admin Portal
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={storefrontUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-brand-coffee hover:underline"
            >
              Open Storefront <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <span className="hidden md:inline text-xs text-brand-muted">
              {user.email} ({user.role})
            </span>
            <button
              onClick={async () => {
                await logout();
                router.replace("/login");
              }}
              className="px-3 py-1.5 rounded-xl border border-brand-line text-xs font-semibold text-red-700 hover:bg-red-50 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-white">
        <AdminDashboardClient adminName={user.name} />
      </main>
    </div>
  );
}
