"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { User, MapPin, Package, Trash2, Plus, CheckCircle2 } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
}

export default function ProfilePage() {
  const { user, authLoading, refreshAuth, toast } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    state: "Karnataka",
    pincode: "",
  });

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || "");
      fetch("/api/addresses")
        .then((r) => (r.ok ? r.json() : { addresses: [] }))
        .then((d) => setAddresses(d.addresses || []));
    }
  }, [user]);

  if (authLoading) return <div className="py-20 text-center text-sm text-brand-muted">Loading profile...</div>;
  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold uppercase text-brand-ink">Sign In Required</h1>
        <p className="text-sm text-brand-muted mt-2">Sign in to view your profile and saved addresses.</p>
        <Link href="/login" className="btn-gold inline-block mt-6 px-6 py-2.5 rounded-xl text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    if (res.ok) {
      await refreshAuth();
      toast("Profile updated");
    } else {
      toast("Could not update profile", "error");
    }
  };

  const addAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (res.ok) {
      setAddresses((prev) => [data.address, ...prev]);
      setShowAdd(false);
      setAddrForm({ label: "Home", fullName: "", phone: "", line1: "", city: "", state: "Karnataka", pincode: "" });
      toast("Address saved");
    } else {
      toast(data.error || "Invalid address", "error");
    }
  };

  const deleteAddress = async (id: string) => {
    const res = await fetch(`/api/addresses?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast("Address removed");
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-brand-ink">My Profile</h1>
          <p className="text-sm text-brand-muted flex items-center gap-2 mt-1">
            {user.email}
            {user.emailVerifiedAt && (
              <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/orders" className="px-4 py-2 rounded-xl border border-brand-line text-sm font-semibold flex items-center gap-1.5 hover:bg-brand-cream">
            <Package className="w-4 h-4" /> My Orders
          </Link>
          {(user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
            <a
              href={process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"}
              className="btn-gold px-4 py-2 rounded-xl text-sm font-semibold"
            >
              Admin Portal ↗
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={saveProfile} className="lg:col-span-5 rounded-2xl border border-brand-line bg-white p-6 space-y-4 h-fit">
          <h2 className="text-base font-bold text-brand-ink flex items-center gap-2">
            <User className="w-4 h-4 text-brand-gold" /> Personal Details
          </h2>
          <div>
            <label className="block text-xs font-semibold text-brand-muted mb-1">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-brand-line text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-muted mb-1">Phone Number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-brand-line text-sm"
            />
          </div>
          <button type="submit" className="btn-gold w-full h-10 rounded-xl text-sm font-semibold">
            Save Changes
          </button>
        </form>

        <div className="lg:col-span-7 rounded-2xl border border-brand-line bg-brand-warm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-brand-ink flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-gold" /> Saved Addresses
            </h2>
            <button
              onClick={() => setShowAdd((v) => !v)}
              className="text-xs font-bold text-brand-coffee flex items-center gap-1 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add New
            </button>
          </div>

          {showAdd && (
            <form onSubmit={addAddress} className="rounded-xl bg-white border border-brand-line p-4 grid grid-cols-2 gap-3">
              <input required placeholder="Full name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="h-9 px-3 rounded-lg border border-brand-line text-xs" />
              <input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="h-9 px-3 rounded-lg border border-brand-line text-xs" />
              <input required placeholder="Address line 1" value={addrForm.line1} onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })} className="col-span-2 h-9 px-3 rounded-lg border border-brand-line text-xs" />
              <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="h-9 px-3 rounded-lg border border-brand-line text-xs" />
              <input required placeholder="Pincode (6 digits)" maxLength={6} value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value.replace(/\D/g, "") })} className="h-9 px-3 rounded-lg border border-brand-line text-xs" />
              <button type="submit" className="col-span-2 btn-gold h-9 rounded-lg text-xs font-semibold">Save Address</button>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="text-sm text-brand-muted">No saved addresses yet.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((a) => (
                <div key={a.id} className="rounded-xl bg-white border border-brand-line p-4 flex justify-between items-start text-sm">
                  <div>
                    <p className="font-bold text-brand-ink">{a.label} — {a.fullName}</p>
                    <p className="text-brand-text text-xs mt-0.5">{a.line1}, {a.city}, {a.state} - {a.pincode}</p>
                    <p className="text-brand-muted text-xs mt-0.5">Phone: {a.phone}</p>
                  </div>
                  <button onClick={() => deleteAddress(a.id)} className="text-brand-muted hover:text-red-600 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
