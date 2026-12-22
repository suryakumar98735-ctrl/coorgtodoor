"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface CartItemClient {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  name: string;
  slug: string;
  categoryName: string;
  variantLabel: string;
  weight: string;
  sku: string;
  imageUrl: string | null;
  unitPrice: number;
  regularPrice: number;
  lineTotal: number;
  stockQty: number;
}

export interface CartState {
  items: CartItemClient[];
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  freeShippingThreshold: number;
  amountForFreeShipping: number;
  total: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  emailVerifiedAt: string | null;
}

export interface DeliveryCity {
  city: string;
  state: string;
  pincode: string;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "error";
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  cart: CartState;
  wishlistIds: string[];
  deliveryCity: DeliveryCity;
  setDeliveryCity: (c: DeliveryCity) => void;
  refreshAuth: () => Promise<void>;
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  addToCart: (productId: string, variantId?: string | null, quantity?: number) => Promise<boolean>;
  updateCartQty: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  logout: () => Promise<void>;
  toast: (message: string, type?: "success" | "error") => void;
}

const emptyCart: CartState = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  deliveryCharge: 0,
  freeShippingThreshold: 999,
  amountForFreeShipping: 999,
  total: 0,
};

const defaultCity: DeliveryCity = {
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560001",
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartState>(emptyCart);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [deliveryCity, setDeliveryCityState] = useState<DeliveryCity>(defaultCity);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: "success" | "error" = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
      }
    } catch {
      // ignore transient
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds(data.productIds || []);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ctd_delivery_city");
      if (saved) setDeliveryCityState(JSON.parse(saved));
    } catch {
      // ignore
    }
    refreshAuth();
    refreshCart();
    refreshWishlist();
  }, [refreshAuth, refreshCart, refreshWishlist]);

  const setDeliveryCity = (c: DeliveryCity) => {
    setDeliveryCityState(c);
    try {
      localStorage.setItem("ctd_delivery_city", JSON.stringify(c));
    } catch {
      // ignore
    }
  };

  const addToCart = async (productId: string, variantId?: string | null, quantity = 1) => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, variantId: variantId ?? null, quantity }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not add item to cart", "error");
        return false;
      }
      setCart(data);
      toast("Added to cart");
      return true;
    } catch {
      toast("Network error. Please try again.", "error");
      return false;
    }
  };

  const updateCartQty = async (itemId: string, quantity: number) => {
    const res = await fetch(`/api/cart/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    if (!res.ok) {
      toast("Could not update quantity", "error");
      return;
    }
    await refreshCart();
  };

  const removeCartItem = async (itemId: string) => {
    const res = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
    if (res.ok) {
      await refreshCart();
      toast("Removed from cart");
    }
  };

  const toggleWishlist = async (productId: string) => {
    if (!user) {
      toast("Please sign in to save favourites", "error");
      return false;
    }
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not update wishlist", "error");
      return false;
    }
    setWishlistIds((prev) =>
      data.saved ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
    );
    toast(data.saved ? "Saved to wishlist" : "Removed from wishlist");
    return data.saved;
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds([]);
    await refreshCart();
    toast("Signed out successfully");
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cart,
        wishlistIds,
        deliveryCity,
        setDeliveryCity,
        refreshAuth,
        refreshCart,
        refreshWishlist,
        addToCart,
        updateCartQty,
        removeCartItem,
        toggleWishlist,
        logout,
        toast,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-popover border text-sm font-medium transition-all ${
              t.type === "error"
                ? "bg-red-50 border-red-200 text-red-900"
                : "bg-brand-ink border-brand-coffee text-white"
            }`}
          >
            {t.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-brand-gold-light shrink-0" />
            )}
            <span>{t.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="ml-1 opacity-70 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
