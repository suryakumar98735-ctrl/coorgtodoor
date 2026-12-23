"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Search,
  ShoppingCart,
  User,
  Heart,
  ChevronDown,
  X,
  LogOut,
  Package,
  LayoutDashboard,
  Menu,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useStore } from "./StoreProvider";
import { formatINR } from "@/lib/utils";

interface HeaderProps {
  announcementText: string;
  logoUrl?: string | null;
}

const CITIES = [
  { city: "Bengaluru", state: "Karnataka", pincode: "560001" },
  { city: "Mysuru", state: "Karnataka", pincode: "570001" },
  { city: "Coorg (Madikeri)", state: "Karnataka", pincode: "571201" },
  { city: "Mangaluru", state: "Karnataka", pincode: "575001" },
  { city: "Hyderabad", state: "Telangana", pincode: "500001" },
  { city: "Chennai", state: "Tamil Nadu", pincode: "600001" },
  { city: "Mumbai", state: "Maharashtra", pincode: "400001" },
  { city: "New Delhi", state: "Delhi", pincode: "110001" },
];

export function Header({ announcementText, logoUrl }: HeaderProps) {
  const router = useRouter();
  const { user, cart, wishlistIds, deliveryCity, setDeliveryCity, logout } = useStore();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{
    products: Array<{ id: string; name: string; slug: string; salePrice: number; weight: string; images: Array<{ url: string }> }>;
    categories: Array<{ id: string; name: string; slug: string }>;
  }>({ products: [], categories: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [pincodeInput, setPincodeInput] = useState("");
  const [pincodeMsg, setPincodeMsg] = useState("");
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions({ products: [], categories: [] });
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data);
        }
      } catch {
        // ignore
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setShowSuggestions(false);
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  const checkPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    setPincodeMsg("");
    const res = await fetch(`/api/delivery/check?pincode=${encodeURIComponent(pincodeInput.trim())}`);
    const data = await res.json();
    if (!res.ok) {
      setPincodeMsg(data.error || "Invalid pincode");
      return;
    }
    setDeliveryCity({
      city: data.location.city || "India",
      state: data.location.state || "",
      pincode: data.location.pincode,
    });
    setPincodeMsg(data.message);
    setTimeout(() => setShowCityModal(false), 900);
  };

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  return (
    <>
      {/* Announcement Strip */}
      {announcementText && (
        <div className="bg-brand-dark text-brand-sand text-[12px] py-2 px-4 text-center font-medium tracking-wide no-print">
          <span>{announcementText}</span>
        </div>
      )}

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-brand-line no-print">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-3 pb-3">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <button
                onClick={() => setShowMobileMenu((v) => !v)}
                className="md:hidden p-1.5 rounded-lg border border-brand-line text-brand-ink"
                aria-label="Toggle menu"
              >
                {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <BrandLogo logoUrl={logoUrl} />

              {/* Delivery Location Selector */}
              <button
                onClick={() => setShowCityModal(true)}
                className="hidden lg:flex items-center gap-2 ml-4 px-3 py-1.5 rounded-xl hover:bg-brand-cream transition text-left"
              >
                <MapPin className="w-4 h-4 text-brand-gold shrink-0" />
                <div className="leading-tight">
                  <p className="text-[11px] text-brand-muted">Delivering to</p>
                  <p className="text-[13px] font-semibold text-brand-ink flex items-center gap-1">
                    {deliveryCity.city}
                    {deliveryCity.state ? `, ${deliveryCity.state}` : ""}
                    <span className="text-brand-gold font-medium text-[12px] ml-1">Change ›</span>
                  </p>
                </div>
              </button>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              <Link
                href="/products"
                className="hidden md:inline-flex text-sm font-medium text-brand-text hover:text-brand-coffee transition"
              >
                Shop All
              </Link>
              <Link
                href="/track-order"
                className="hidden xl:inline-flex text-sm font-medium text-brand-text hover:text-brand-coffee transition"
              >
                Track Order
              </Link>
              <Link
                href="/wishlist"
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-brand-text hover:text-brand-coffee transition relative p-1.5"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-coffee text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              {/* Account Dropdown */}
              <div className="relative">
                {user ? (
                  <button
                    onClick={() => setShowAccountMenu((v) => !v)}
                    className="flex items-center gap-1.5 text-sm font-medium text-brand-ink hover:text-brand-coffee px-2.5 py-1.5 rounded-xl hover:bg-brand-cream transition"
                  >
                    <User className="w-4 h-4 text-brand-coffee" />
                    <span className="hidden sm:inline max-w-[110px] truncate">
                      {user.name.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-brand-muted" />
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="flex items-center gap-1.5 text-sm font-medium text-brand-ink hover:text-brand-coffee px-2.5 py-1.5 rounded-xl hover:bg-brand-cream transition"
                  >
                    <User className="w-4 h-4 text-brand-coffee" />
                    <span className="hidden sm:inline">Login / Sign up</span>
                  </Link>
                )}

                {user && showAccountMenu && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-popover border border-brand-line py-2 z-50"
                    onMouseLeave={() => setShowAccountMenu(false)}
                  >
                    <div className="px-4 py-2 border-b border-brand-line">
                      <p className="text-sm font-semibold text-brand-ink truncate">{user.name}</p>
                      <p className="text-xs text-brand-muted truncate">{user.email}</p>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-brand-text hover:bg-brand-cream"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-brand-text hover:bg-brand-cream"
                    >
                      <Package className="w-4 h-4" /> My Orders
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-brand-text hover:bg-brand-cream"
                    >
                      <Heart className="w-4 h-4" /> Wishlist ({wishlistIds.length})
                    </Link>
                    {isAdmin && (
                      <a
                        href={process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"}
                        onClick={() => setShowAccountMenu(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-brand-coffee bg-brand-sand/70 hover:bg-brand-sand"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Admin Portal ↗
                      </a>
                    )}
                    <button
                      onClick={async () => {
                        setShowAccountMenu(false);
                        await logout();
                        router.push("/");
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50 border-t border-brand-line mt-1"
                    >
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                )}
              </div>

              {/* Cart Button */}
              <Link
                href="/cart"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-brand-line bg-brand-warm hover:border-brand-gold transition"
              >
                <ShoppingCart className="w-4 h-4 text-brand-coffee" />
                <span className="hidden sm:inline text-sm font-semibold text-brand-ink">Cart</span>
                <span className="w-5 h-5 rounded-full bg-brand-gold text-white text-[11px] font-bold flex items-center justify-center">
                  {cart.itemCount}
                </span>
              </Link>
            </div>
          </div>

          {/* Search Bar Row */}
          <div ref={searchRef} className="relative mt-3">
            <form onSubmit={handleSearch} className="flex items-center w-full">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-brand-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  placeholder="Search for products, categories and more"
                  className="w-full h-11 pl-11 pr-10 rounded-l-xl border border-r-0 border-brand-border bg-white text-sm text-brand-ink placeholder:text-[#817a73] focus:outline-none focus:border-brand-gold"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSuggestions({ products: [], categories: [] });
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-ink"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="btn-gold h-11 px-6 rounded-r-xl text-sm font-semibold tracking-wide shrink-0"
              >
                Search
              </button>
            </form>

            {/* Autocomplete Dropdown */}
            {showSuggestions && (suggestions.products.length > 0 || suggestions.categories.length > 0) && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-2xl border border-brand-line shadow-popover p-3 z-50">
                {suggestions.categories.length > 0 && (
                  <div className="mb-2 pb-2 border-b border-brand-line">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-muted px-2 mb-1">
                      Categories
                    </p>
                    <div className="flex flex-wrap gap-2 px-2">
                      {suggestions.categories.map((c) => (
                        <Link
                          key={c.id}
                          href={`/category/${c.slug}`}
                          onClick={() => setShowSuggestions(false)}
                          className="text-xs font-medium px-3 py-1 rounded-full bg-brand-cream border border-brand-line hover:border-brand-gold text-brand-coffee"
                        >
                          {c.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {suggestions.products.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-muted px-2 mb-1">
                      Products
                    </p>
                    {suggestions.products.map((p) => (
                      <Link
                        key={p.id}
                        href={`/products/${p.slug}`}
                        onClick={() => setShowSuggestions(false)}
                        className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-brand-cream transition"
                      >
                        <img
                          src={p.images[0]?.url || "/placeholder.jpg"}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover border border-brand-line bg-brand-cream"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-brand-ink truncate">{p.name}</p>
                          <p className="text-xs text-brand-muted">{p.weight}</p>
                        </div>
                        <span className="text-sm font-semibold text-brand-coffee">
                          {formatINR(p.salePrice)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Drawer */}
        {showMobileMenu && (
          <div className="md:hidden border-t border-brand-line bg-brand-warm px-4 py-4 space-y-2">
            <button
              onClick={() => {
                setShowMobileMenu(false);
                setShowCityModal(true);
              }}
              className="flex items-center gap-2 text-sm text-brand-coffee font-medium py-1.5"
            >
              <MapPin className="w-4 h-4 text-brand-gold" />
              Delivering to {deliveryCity.city} (Change)
            </button>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-brand-line text-sm">
              <Link href="/products" onClick={() => setShowMobileMenu(false)} className="py-1.5 font-medium">
                All Products
              </Link>
              <Link href="/track-order" onClick={() => setShowMobileMenu(false)} className="py-1.5 font-medium">
                Track Order
              </Link>
              <Link href="/about" onClick={() => setShowMobileMenu(false)} className="py-1.5 font-medium">
                About Us
              </Link>
              <Link href="/contact" onClick={() => setShowMobileMenu(false)} className="py-1.5 font-medium">
                Contact
              </Link>
              <Link href="/faq" onClick={() => setShowMobileMenu(false)} className="py-1.5 font-medium">
                FAQ
              </Link>
              <Link href="/wishlist" onClick={() => setShowMobileMenu(false)} className="py-1.5 font-medium">
                Wishlist ({wishlistIds.length})
              </Link>
              {isAdmin && (
                <a
                  href={process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"}
                  onClick={() => setShowMobileMenu(false)}
                  className="py-1.5 font-semibold text-brand-coffee col-span-2"
                >
                  Admin Portal ↗
                </a>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Delivery City Modal */}
      {showCityModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-popover border border-brand-line">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-brand-ink">Choose your delivery city</h3>
              <button
                onClick={() => setShowCityModal(false)}
                className="p-1 rounded-lg hover:bg-brand-cream"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={checkPincode} className="flex gap-2 mb-3">
              <input
                type="text"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit pincode"
                className="flex-1 h-10 px-3 rounded-xl border border-brand-border text-sm focus:outline-none focus:border-brand-gold"
              />
              <button type="submit" className="btn-gold px-4 rounded-xl text-sm font-semibold">
                Check
              </button>
            </form>
            {pincodeMsg && <p className="text-xs font-medium text-brand-forest mb-3">{pincodeMsg}</p>}
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted mb-2">
              Popular Cities
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CITIES.map((c) => (
                <button
                  key={c.pincode}
                  onClick={() => {
                    setDeliveryCity(c);
                    setShowCityModal(false);
                  }}
                  className={`text-left px-3 py-2.5 rounded-xl border text-sm transition ${
                    deliveryCity.pincode === c.pincode
                      ? "border-brand-gold bg-brand-sand text-brand-coffee font-semibold"
                      : "border-brand-line hover:border-brand-border"
                  }`}
                >
                  <p className="font-medium leading-tight">{c.city}</p>
                  <p className="text-[11px] text-brand-muted">{c.state}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
