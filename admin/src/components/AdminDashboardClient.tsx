"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Users,
  Ticket,
  MapPin,
  Image as ImageIcon,
  Settings,
  Plus,
  Trash2,
  Upload,
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Pencil,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { formatINR, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "@/lib/utils";
import { useStore } from "./StoreProvider";
import { ImageUploader, type UploadedImage } from "./ImageUploader";

type Tab =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "coupons"
  | "delivery"
  | "banners"
  | "settings";

const ALL_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export function AdminDashboardClient({ adminName }: { adminName: string }) {
  const router = useRouter();
  const { toast } = useStore();
  const [tab, setTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [settings, setSettings] = useState<Array<{ key: string; value: string; label?: string; group: string }>>([]);

  // Product Form State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pForm, setPForm] = useState({
    name: "",
    sku: "",
    categoryId: "",
    regularPrice: "499",
    salePrice: "449",
    weight: "250g",
    stockQty: "25",
    shortDesc: "",
    description: "",
    images: [] as UploadedImage[],
    isFeatured: false,
    isInDemand: true,
    isBestSeller: false,
    isNewArrival: false,
    status: "PUBLISHED",
  });

  // Category Form State
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({
    name: "",
    slug: "",
    description: "",
    imageUrl: "",
    imagePublicId: "",
    sortOrder: "11",
    isActive: true,
    updateSlugFromName: false,
  });

  // Category Delete / Reassignment Modal State (NO browser confirm() dialogs)
  const [deleteCatModal, setDeleteCatModal] = useState<{
    id: string;
    name: string;
    slug: string;
    imageUrl: string | null;
    linkedCount: number;
    reassignToId: string;
    submitting: boolean;
  } | null>(null);

  // Banner Form State
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    eyebrow: "",
    badgeText: "",
    ctaLabel: "SHOP NOW",
    ctaHref: "/products",
    imageUrl: "",
    imagePublicId: "",
    placement: "HERO_CENTER",
    sortOrder: "1",
    isActive: true,
  });

  // Quick Add States
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    description: "",
    discountType: "PERCENT",
    discountValue: "10",
    minOrderValue: "499",
  });
  const [newLoc, setNewLoc] = useState({
    city: "",
    state: "Karnataka",
    pincode: "",
    deliveryFee: "50",
    estimatedDays: "2-4 business days",
  });

  const syncStorefront = () => {
    router.refresh();
  };

  const loadTab = useCallback(async (t: Tab) => {
    setLoading(true);
    try {
      if (t === "overview") {
        const res = await fetch("/api/admin/overview", { cache: "no-store" });
        if (res.ok) setOverview(await res.json());
      } else if (t === "products") {
        const [pr, cr] = await Promise.all([
          fetch("/api/admin/products", { cache: "no-store" }),
          fetch("/api/admin/categories", { cache: "no-store" }),
        ]);
        if (pr.ok) setProducts((await pr.json()).products || []);
        if (cr.ok) setCategories((await cr.json()).categories || []);
      } else if (t === "categories") {
        const res = await fetch("/api/admin/categories", { cache: "no-store" });
        if (res.ok) setCategories((await res.json()).categories || []);
      } else if (t === "orders") {
        const res = await fetch("/api/admin/orders", { cache: "no-store" });
        if (res.ok) setOrders((await res.json()).orders || []);
      } else if (t === "customers") {
        const res = await fetch("/api/admin/customers", { cache: "no-store" });
        if (res.ok) setCustomers((await res.json()).users || []);
      } else if (t === "coupons") {
        const res = await fetch("/api/admin/coupons", { cache: "no-store" });
        if (res.ok) setCoupons((await res.json()).coupons || []);
      } else if (t === "delivery") {
        const res = await fetch("/api/admin/delivery", { cache: "no-store" });
        if (res.ok) setLocations((await res.json()).locations || []);
      } else if (t === "banners") {
        const res = await fetch("/api/admin/banners", { cache: "no-store" });
        if (res.ok) setBanners((await res.json()).banners || []);
      } else if (t === "settings") {
        const res = await fetch("/api/admin/settings", { cache: "no-store" });
        if (res.ok) setSettings((await res.json()).settings || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTab(tab);
  }, [tab, loadTab]);

  // ===================== PRODUCTS =====================
  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanImages = pForm.images.filter((img) => img.url?.trim());
    const payload = {
      ...pForm,
      regularPrice: Number(pForm.regularPrice),
      salePrice: Number(pForm.salePrice),
      stockQty: Number(pForm.stockQty),
      images: cleanImages,
      imageUrls: cleanImages.map((img) => img.url),
    };
    const url = editingProductId ? `/api/admin/products/${editingProductId}` : "/api/admin/products";
    const method = editingProductId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not save product", "error");
      return;
    }
    toast(editingProductId ? "Product updated & synced to storefront" : "Product created & live on storefront");
    setShowProductForm(false);
    setEditingProductId(null);
    syncStorefront();
    loadTab("products");
  };

  const editProduct = (p: any) => {
    setEditingProductId(p.id);
    setPForm({
      name: p.name,
      sku: p.sku,
      categoryId: p.categoryId,
      regularPrice: String(p.regularPrice),
      salePrice: String(p.salePrice),
      weight: p.weight,
      stockQty: String(p.stockQty),
      shortDesc: p.shortDesc || "",
      description: p.description || "",
      images: (p.images || []).map((img: any) => ({
        url: img.url,
        publicId: img.publicId ?? null,
      })),
      isFeatured: Boolean(p.isFeatured),
      isInDemand: Boolean(p.isInDemand),
      isBestSeller: Boolean(p.isBestSeller),
      isNewArrival: Boolean(p.isNewArrival),
      status: p.status,
    });
    setShowProductForm(true);
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Product deleted & storefront updated");
      syncStorefront();
      loadTab("products");
    }
  };

  // ===================== CATEGORIES =====================
  const resetCatForm = () => {
    setEditingCatId(null);
    setCatForm({
      name: "",
      slug: "",
      description: "",
      imageUrl: "",
      imagePublicId: "",
      sortOrder: String(categories.length + 1),
      isActive: true,
      updateSlugFromName: false,
    });
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: editingCatId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        editingCatId
          ? { id: editingCatId, ...catForm, sortOrder: Number(catForm.sortOrder) }
          : { ...catForm, sortOrder: Number(catForm.sortOrder) }
      ),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not save category", "error");
      return;
    }
    toast(editingCatId ? "Category updated & synced" : "Category added & live on storefront");
    resetCatForm();
    syncStorefront();
    loadTab("categories");
  };

  const editCategory = (c: any) => {
    setEditingCatId(c.id);
    setCatForm({
      name: c.name,
      slug: c.slug,
      description: c.description || "",
      imageUrl: c.imageUrl || "",
      imagePublicId: c.imagePublicId || "",
      sortOrder: String(c.sortOrder ?? 0),
      isActive: Boolean(c.isActive),
      updateSlugFromName: false,
    });
  };

  const initiateDeleteCategory = (c: any) => {
    const linkedCount = c._count?.products ?? 0;
    const other = categories.find((x) => x.id !== c.id);
    setDeleteCatModal({
      id: c.id,
      name: c.name,
      slug: c.slug,
      imageUrl: c.imageUrl || null,
      linkedCount,
      reassignToId: other?.id || "",
      submitting: false,
    });
  };

  const confirmDeleteCategory = async () => {
    if (!deleteCatModal || deleteCatModal.submitting) return;
    if (deleteCatModal.linkedCount > 0 && !deleteCatModal.reassignToId) {
      toast("Please select a target category to reassign products.", "error");
      return;
    }

    setDeleteCatModal({ ...deleteCatModal, submitting: true });
    try {
      const url =
        deleteCatModal.linkedCount > 0
          ? `/api/admin/categories?id=${encodeURIComponent(
              deleteCatModal.id
            )}&reassignToId=${encodeURIComponent(deleteCatModal.reassignToId)}`
          : `/api/admin/categories?id=${encodeURIComponent(deleteCatModal.id)}`;

      const res = await fetch(url, { method: "DELETE" });
      const d = await res.json();
      if (!res.ok) {
        if (d.requiresReassignment) {
          const other = categories.find((x) => x.id !== deleteCatModal.id);
          setDeleteCatModal({
            ...deleteCatModal,
            linkedCount: d.linkedCount,
            reassignToId: other?.id || "",
            submitting: false,
          });
          toast(d.error || "Please reassign linked products first.", "error");
          return;
        }
        setDeleteCatModal({ ...deleteCatModal, submitting: false });
        toast(d.error || "Failed to delete category.", "error");
        return;
      }

      if (d.reassignedCount > 0) {
        toast(
          `Moved ${d.reassignedCount} product(s) to "${d.reassignedTo}" & deleted "${deleteCatModal.name}"`
        );
      } else {
        toast(`Category "${deleteCatModal.name}" deleted & storefront updated`);
      }
      setDeleteCatModal(null);
      syncStorefront();
      loadTab("categories");
    } catch {
      setDeleteCatModal((prev) => (prev ? { ...prev, submitting: false } : null));
      toast("Network error while deleting category.", "error");
    }
  };

  // ===================== BANNERS =====================
  const resetBannerForm = () => {
    setEditingBannerId(null);
    setBannerForm({
      title: "",
      subtitle: "",
      eyebrow: "",
      badgeText: "",
      ctaLabel: "SHOP NOW",
      ctaHref: "/products",
      imageUrl: "",
      imagePublicId: "",
      placement: "HERO_CENTER",
      sortOrder: "1",
      isActive: true,
    });
  };

  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: editingBannerId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        editingBannerId
          ? { id: editingBannerId, ...bannerForm, sortOrder: Number(bannerForm.sortOrder) }
          : { ...bannerForm, sortOrder: Number(bannerForm.sortOrder) }
      ),
    });
    const d = await res.json();
    if (!res.ok) {
      toast(d.error || "Could not save banner", "error");
      return;
    }
    toast(editingBannerId ? "Banner updated & synced" : "Banner added & live on homepage");
    resetBannerForm();
    syncStorefront();
    loadTab("banners");
  };

  const toggleBannerActive = async (b: any) => {
    const res = await fetch("/api/admin/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: b.id, isActive: !b.isActive }),
    });
    if (res.ok) {
      toast(b.isActive ? "Banner deactivated" : "Banner activated");
      syncStorefront();
      loadTab("banners");
    }
  };

  const quickUpdateOrderStatus = async (orderId: string, status: string) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast(`Order status → ${ORDER_STATUS_LABELS[status] || status}`);
      loadTab("orders");
    }
  };

  const saveSettings = async () => {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings: settings.map((s) => ({ key: s.key, value: s.value })) }),
    });
    if (res.ok) {
      toast("Site settings saved & synced to storefront!");
      syncStorefront();
    } else {
      toast("Failed to save settings", "error");
    }
  };

  const navItems: Array<{ id: Tab; label: string; icon: any }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "customers", label: "Customers", icon: Users },
    { id: "coupons", label: "Coupons", icon: Ticket },
    { id: "delivery", label: "Delivery", icon: MapPin },
    { id: "banners", label: "Banners", icon: ImageIcon },
    { id: "settings", label: "Site Content", icon: Settings },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-brand-line">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
            Store Administration
          </p>
          <h1 className="font-display text-3xl font-bold uppercase text-brand-ink">
            Admin Dashboard
          </h1>
          <p className="text-xs text-brand-muted mt-0.5">Signed in as {adminName}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => loadTab(tab)}
            className="px-3.5 py-2 rounded-xl border border-brand-line text-xs font-semibold flex items-center gap-1.5 hover:bg-brand-cream"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <a
            href={process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000"}
            target="_blank"
            rel="noreferrer"
            className="btn-gold px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
          >
            View Live Store <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar py-4 border-b border-brand-line mb-6">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 shrink-0 transition ${
                active
                  ? "bg-brand-coffee text-white shadow-sm"
                  : "bg-brand-warm border border-brand-line text-brand-text hover:border-brand-gold"
              }`}
            >
              <Icon className="w-4 h-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {loading && <p className="text-sm text-brand-muted py-6">Loading data...</p>}

      {/* OVERVIEW */}
      {!loading && tab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Revenue", value: formatINR(overview.stats.totalRevenue), accent: "text-emerald-700" },
              { label: "Total Orders", value: overview.stats.totalOrders, accent: "text-brand-coffee" },
              { label: "Pending Orders", value: overview.stats.pendingOrders, accent: "text-amber-700" },
              { label: "Completed Orders", value: overview.stats.completedOrders, accent: "text-brand-forest" },
              { label: "Customers", value: overview.stats.totalCustomers, accent: "text-brand-ink" },
              { label: "Products", value: overview.stats.totalProducts, accent: "text-brand-ink" },
              { label: "Low Stock Alerts", value: overview.stats.lowStockCount, accent: "text-red-700" },
              { label: "Newsletter Subs", value: overview.stats.newsletterCount, accent: "text-brand-gold-dark" },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-brand-line bg-white p-5">
                <p className="text-xs font-semibold text-brand-muted uppercase tracking-wider">{k.label}</p>
                <p className={`font-display text-3xl font-bold mt-1 ${k.accent}`}>{k.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 rounded-2xl border border-brand-line bg-white p-5 overflow-x-auto">
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-ink mb-4">Recent Orders</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-brand-muted border-b border-brand-line">
                    <th className="pb-2">Order</th>
                    <th className="pb-2">Customer</th>
                    <th className="pb-2">Total</th>
                    <th className="pb-2">Payment</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-line">
                  {overview.recentOrders.map((o: any) => (
                    <tr key={o.id}>
                      <td className="py-3 font-mono font-semibold text-brand-coffee">{o.orderNumber}</td>
                      <td className="py-3">{o.customerName}</td>
                      <td className="py-3 font-semibold">{formatINR(o.totalAmount)}</td>
                      <td className="py-3 text-xs">{o.paymentMethod} • {o.paymentStatus}</td>
                      <td className="py-3">
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${ORDER_STATUS_COLORS[o.status] || ""}`}>
                          {ORDER_STATUS_LABELS[o.status] || o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-brand-line bg-brand-warm p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-ink flex items-center gap-1.5 mb-3">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Low Stock Products
              </h2>
              {overview.lowStockProducts.length === 0 ? (
                <p className="text-xs text-brand-muted">All products are well stocked!</p>
              ) : (
                <div className="space-y-2.5">
                  {overview.lowStockProducts.map((p: any) => (
                    <div key={p.id} className="flex justify-between items-center bg-white border border-brand-line rounded-xl px-3 py-2 text-xs">
                      <div>
                        <p className="font-semibold text-brand-ink">{p.name}</p>
                        <p className="text-brand-muted">{p.sku}</p>
                      </div>
                      <span className="font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
                        {p.stockQty} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {!loading && tab === "products" && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-brand-ink">Products ({products.length})</h2>
            <button
              onClick={() => {
                setEditingProductId(null);
                setPForm({
                  name: "",
                  sku: `CTD-NEW-${Math.floor(100 + Math.random() * 900)}`,
                  categoryId: categories[0]?.id || "",
                  regularPrice: "499",
                  salePrice: "449",
                  weight: "250g",
                  stockQty: "25",
                  shortDesc: "",
                  description: "",
                  images: [],
                  isFeatured: false,
                  isInDemand: true,
                  isBestSeller: false,
                  isNewArrival: true,
                  status: "PUBLISHED",
                });
                setShowProductForm((v) => !v);
              }}
              className="btn-gold px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>

          {showProductForm && (
            <form onSubmit={saveProduct} className="rounded-2xl border border-brand-border bg-brand-warm p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <h3 className="md:col-span-3 font-bold text-brand-ink">
                {editingProductId ? "Edit Product" : "New Product"}
              </h3>
              <input required placeholder="Product Name *" value={pForm.name} onChange={(e) => setPForm({ ...pForm, name: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <input required placeholder="SKU *" value={pForm.sku} onChange={(e) => setPForm({ ...pForm, sku: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm uppercase" />
              <select required value={pForm.categoryId} onChange={(e) => setPForm({ ...pForm, categoryId: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input required type="number" placeholder="Regular Price (₹)" value={pForm.regularPrice} onChange={(e) => setPForm({ ...pForm, regularPrice: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <input required type="number" placeholder="Sale Price (₹)" value={pForm.salePrice} onChange={(e) => setPForm({ ...pForm, salePrice: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <input required placeholder="Weight (e.g. 250g)" value={pForm.weight} onChange={(e) => setPForm({ ...pForm, weight: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <input required type="number" placeholder="Stock Quantity" value={pForm.stockQty} onChange={(e) => setPForm({ ...pForm, stockQty: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <select value={pForm.status} onChange={(e) => setPForm({ ...pForm, status: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm">
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
              <div className="md:col-span-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-ink">Product Images</span>
                  <span className="text-[10px] font-medium text-brand-muted">
                    Folder: coorg-to-door/products • Max 5MB per image
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {pForm.images.map((img, idx) => (
                    <ImageUploader
                      key={`${idx}-${img.publicId || img.url}`}
                      folder="products"
                      label={idx === 0 ? "Primary Image" : `Gallery Image ${idx + 1}`}
                      value={img}
                      onNotify={toast}
                      onChange={(next) => {
                        setPForm((prev) => {
                          const list = [...prev.images];
                          if (!next) {
                            list.splice(idx, 1);
                          } else {
                            list[idx] = next;
                          }
                          return { ...prev, images: list };
                        });
                      }}
                    />
                  ))}
                  <ImageUploader
                    folder="products"
                    label={pForm.images.length === 0 ? "Upload Primary Image" : "Add Another Image"}
                    value={null}
                    onNotify={toast}
                    deleteOnRemove={false}
                    onChange={(next) => {
                      if (next?.url) {
                        setPForm((prev) => ({ ...prev, images: [...prev.images, next] }));
                      }
                    }}
                  />
                </div>
              </div>
              <input placeholder="Short description" value={pForm.shortDesc} onChange={(e) => setPForm({ ...pForm, shortDesc: e.target.value })} className="md:col-span-3 h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <textarea required rows={3} placeholder="Full description *" value={pForm.description} onChange={(e) => setPForm({ ...pForm, description: e.target.value })} className="md:col-span-3 p-3 rounded-xl border border-brand-line bg-white text-sm" />
              <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-4 text-xs font-semibold">
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={pForm.isFeatured} onChange={(e) => setPForm({ ...pForm, isFeatured: e.target.checked })} /> Featured</label>
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={pForm.isInDemand} onChange={(e) => setPForm({ ...pForm, isInDemand: e.target.checked })} /> In Demand</label>
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={pForm.isBestSeller} onChange={(e) => setPForm({ ...pForm, isBestSeller: e.target.checked })} /> Best Seller</label>
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={pForm.isNewArrival} onChange={(e) => setPForm({ ...pForm, isNewArrival: e.target.checked })} /> New Arrival</label>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setShowProductForm(false)} className="px-4 py-2 rounded-xl border border-brand-line bg-white text-xs font-semibold">Cancel</button>
                  <button type="submit" className="btn-gold px-5 py-2 rounded-xl text-xs font-bold">Save Product</button>
                </div>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-brand-line bg-white overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-brand-warm text-xs text-brand-muted uppercase">
                <tr>
                  <th className="p-3 text-left">Product</th>
                  <th className="p-3 text-left">Category</th>
                  <th className="p-3 text-left">Price</th>
                  <th className="p-3 text-left">Stock</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-line">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3 flex items-center gap-3">
                      <img src={p.images?.[0]?.url || ""} alt="" className="w-10 h-10 rounded-lg object-cover bg-brand-cream border border-brand-line" />
                      <div>
                        <p className="font-semibold text-brand-ink">{p.name}</p>
                        <p className="text-[11px] text-brand-muted">{p.sku} • {p.weight}</p>
                      </div>
                    </td>
                    <td className="p-3 text-xs">{p.category?.name}</td>
                    <td className="p-3">
                      <span className="font-bold">{formatINR(p.salePrice)}</span>
                      <span className="text-xs text-brand-muted line-through ml-1.5">{formatINR(p.regularPrice)}</span>
                    </td>
                    <td className="p-3 text-xs font-semibold">{p.stockQty}</td>
                    <td className="p-3">
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${p.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-600"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button onClick={() => editProduct(p)} className="text-xs font-semibold text-brand-coffee hover:underline">Edit</button>
                      <button onClick={() => deleteProduct(p.id)} className="text-xs font-semibold text-red-600 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES (Full Edit + Image Upload + Safe Reassignment Delete) */}
      {!loading && tab === "categories" && (
        <div className="space-y-5">
          <form onSubmit={saveCategory} className="rounded-2xl border border-brand-border bg-brand-warm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-ink">
                {editingCatId ? "Edit Category" : "Add New Category"}
              </h2>
              {editingCatId && (
                <button type="button" onClick={resetCatForm} className="text-xs font-semibold text-brand-muted hover:text-brand-ink flex items-center gap-1">
                  <X className="w-3.5 h-3.5" /> Cancel Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input required placeholder="Category Name *" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <input placeholder="Slug (auto if blank)" value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <input placeholder="Sort Order (e.g. 1)" type="number" value={catForm.sortOrder} onChange={(e) => setCatForm({ ...catForm, sortOrder: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <div className="md:col-span-4">
                <ImageUploader
                  folder="categories"
                  label="Category Image (coorg-to-door/categories)"
                  value={catForm.imageUrl ? { url: catForm.imageUrl, publicId: catForm.imagePublicId || null } : null}
                  onNotify={toast}
                  onChange={(next) =>
                    setCatForm((c) => ({
                      ...c,
                      imageUrl: next?.url || "",
                      imagePublicId: next?.publicId || "",
                    }))
                  }
                />
              </div>
              <input placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} className="md:col-span-2 h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <div className="flex items-center gap-4 text-xs font-semibold">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={catForm.isActive} onChange={(e) => setCatForm({ ...catForm, isActive: e.target.checked })} /> Active
                </label>
                {editingCatId && (
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={catForm.updateSlugFromName} onChange={(e) => setCatForm({ ...catForm, updateSlugFromName: e.target.checked })} /> Update slug
                  </label>
                )}
              </div>
              <button type="submit" className="btn-gold h-10 rounded-xl text-xs font-bold">
                {editingCatId ? "Save Category Changes" : "+ Add Category"}
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((c) => (
              <div key={c.id} className={`rounded-2xl border bg-white p-4 flex items-center gap-3 justify-between ${c.isActive ? "border-brand-line" : "border-amber-200 bg-amber-50/30"}`}>
                <div className="flex items-center gap-3 min-w-0">
                  {c.imageUrl ? (
                    <img src={c.imageUrl} alt={c.name} className="w-12 h-12 rounded-full object-cover bg-brand-cream border border-brand-line shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-brand-cream border border-brand-line flex items-center justify-center shrink-0 text-xs font-bold text-brand-coffee">
                      {c.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-brand-ink truncate flex items-center gap-1.5">
                      {c.name}
                      {!c.isActive && <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-200 text-stone-700">Hidden</span>}
                    </p>
                    <p className="text-xs text-brand-muted truncate">
                      {c._count?.products ?? 0} products • /{c.slug} • #{c.sortOrder}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => editCategory(c)}
                    className="p-2 rounded-lg text-brand-coffee hover:bg-brand-cream"
                    title="Edit category"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => initiateDeleteCategory(c)}
                    className="p-2 rounded-lg text-brand-muted hover:text-red-600 hover:bg-red-50"
                    title="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS */}
      {!loading && tab === "orders" && (
        <div className="rounded-2xl border border-brand-line bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-brand-warm text-xs text-brand-muted uppercase">
              <tr>
                <th className="p-3 text-left">Order</th>
                <th className="p-3 text-left">Customer</th>
                <th className="p-3 text-left">Amount</th>
                <th className="p-3 text-left">Payment</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3">
                    <p className="font-mono font-bold text-brand-coffee">{o.orderNumber}</p>
                    <p className="text-[11px] text-brand-muted">{new Date(o.createdAt).toLocaleString("en-IN")}</p>
                  </td>
                  <td className="p-3">
                    <p className="font-semibold">{o.customerName}</p>
                    <p className="text-xs text-brand-muted">{o.deliveryCity} ({o.deliveryPincode})</p>
                  </td>
                  <td className="p-3 font-bold">{formatINR(o.totalAmount)}</td>
                  <td className="p-3 text-xs">{o.paymentMethod}<br /><span className="font-semibold">{o.paymentStatus}</span></td>
                  <td className="p-3">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${ORDER_STATUS_COLORS[o.status] || ""}`}>
                      {ORDER_STATUS_LABELS[o.status] || o.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <select
                      value={o.status}
                      onChange={(e) => quickUpdateOrderStatus(o.id, e.target.value)}
                      className="h-9 px-2 rounded-lg border border-brand-line bg-white text-xs font-medium"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CUSTOMERS */}
      {!loading && tab === "customers" && (
        <div className="rounded-2xl border border-brand-line bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-brand-warm text-xs text-brand-muted uppercase">
              <tr>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Orders</th>
                <th className="p-3 text-left">Role</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {customers.map((u) => (
                <tr key={u.id}>
                  <td className="p-3 font-semibold">{u.name}</td>
                  <td className="p-3 text-xs text-brand-muted">{u.email}</td>
                  <td className="p-3 text-xs font-semibold">{u._count?.orders ?? 0}</td>
                  <td className="p-3">
                    <select
                      value={u.role}
                      onChange={async (e) => {
                        await fetch("/api/admin/customers", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: u.id, role: e.target.value }),
                        });
                        toast("Role updated");
                        loadTab("customers");
                      }}
                      className="h-8 px-2 rounded-lg border border-brand-line text-xs"
                    >
                      <option value="CUSTOMER">Customer</option>
                      <option value="ADMIN">Admin</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                    </select>
                  </td>
                  <td className="p-3 text-xs font-semibold">{u.isActive ? "Active" : "Disabled"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* COUPONS */}
      {!loading && tab === "coupons" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/coupons", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newCoupon),
              });
              if (res.ok) {
                toast("Coupon created");
                setNewCoupon({ code: "", description: "", discountType: "PERCENT", discountValue: "10", minOrderValue: "499" });
                loadTab("coupons");
              }
            }}
            className="rounded-2xl border border-brand-line bg-brand-warm p-5 grid grid-cols-1 md:grid-cols-5 gap-3"
          >
            <input required placeholder="CODE" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm uppercase" />
            <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm">
              <option value="PERCENT">Percent %</option>
              <option value="FLAT">Flat ₹</option>
            </select>
            <input required type="number" placeholder="Value" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
            <input required type="number" placeholder="Min Order ₹" value={newCoupon.minOrderValue} onChange={(e) => setNewCoupon({ ...newCoupon, minOrderValue: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
            <button type="submit" className="btn-gold h-10 rounded-xl text-xs font-bold">+ Add Coupon</button>
          </form>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coupons.map((c) => (
              <div key={c.id} className="rounded-2xl border border-brand-line bg-white p-4 flex justify-between items-start">
                <div>
                  <p className="font-mono font-bold text-brand-coffee text-lg">{c.code}</p>
                  <p className="text-xs text-brand-muted">
                    {c.discountType === "PERCENT" ? `${c.discountValue}% off` : `₹${c.discountValue} off`} • Min ₹{c.minOrderValue}
                  </p>
                  <p className="text-[11px] text-brand-muted mt-1">Used {c.usedCount} times</p>
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/admin/coupons?id=${c.id}`, { method: "DELETE" });
                    toast("Coupon deleted");
                    loadTab("coupons");
                  }}
                  className="text-brand-muted hover:text-red-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DELIVERY */}
      {!loading && tab === "delivery" && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/delivery", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newLoc),
              });
              if (res.ok) {
                toast("Delivery pincode saved & synced");
                setNewLoc({ city: "", state: "Karnataka", pincode: "", deliveryFee: "50", estimatedDays: "2-4 business days" });
                syncStorefront();
                loadTab("delivery");
              }
            }}
            className="rounded-2xl border border-brand-line bg-brand-warm p-5 grid grid-cols-1 md:grid-cols-5 gap-3"
          >
            <input required placeholder="City" value={newLoc.city} onChange={(e) => setNewLoc({ ...newLoc, city: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
            <input required placeholder="State" value={newLoc.state} onChange={(e) => setNewLoc({ ...newLoc, state: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
            <input required maxLength={6} placeholder="Pincode" value={newLoc.pincode} onChange={(e) => setNewLoc({ ...newLoc, pincode: e.target.value.replace(/\D/g, "") })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
            <input required type="number" placeholder="Fee (₹)" value={newLoc.deliveryFee} onChange={(e) => setNewLoc({ ...newLoc, deliveryFee: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
            <button type="submit" className="btn-gold h-10 rounded-xl text-xs font-bold">+ Save Pincode</button>
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {locations.map((l) => (
              <div key={l.id} className="rounded-xl border border-brand-line bg-white p-4 flex justify-between items-center text-sm">
                <div>
                  <p className="font-bold text-brand-ink">{l.city}, {l.state}</p>
                  <p className="text-xs text-brand-muted">PIN {l.pincode} • ₹{l.deliveryFee} • {l.estimatedDays}</p>
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/admin/delivery?id=${l.id}`, { method: "DELETE" });
                    syncStorefront();
                    loadTab("delivery");
                  }}
                  className="text-brand-muted hover:text-red-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BANNERS (Full Edit + Upload + Reorder + Toggle Active) */}
      {!loading && tab === "banners" && (
        <div className="space-y-5">
          <form onSubmit={saveBanner} className="rounded-2xl border border-brand-border bg-brand-warm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-ink">
                {editingBannerId ? "Edit Homepage Banner" : "Add Homepage Banner"}
              </h2>
              {editingBannerId && (
                <button type="button" onClick={resetBannerForm} className="text-xs font-semibold text-brand-muted hover:text-brand-ink flex items-center gap-1">
                  <X className="w-3.5 h-3.5" /> Cancel Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input required placeholder="Headline Title *" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <input placeholder="Eyebrow (e.g. 100% NATURAL)" value={bannerForm.eyebrow} onChange={(e) => setBannerForm({ ...bannerForm, eyebrow: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <div className="md:col-span-3">
                <ImageUploader
                  folder="banners"
                  label="Banner Image (coorg-to-door/banners)"
                  value={bannerForm.imageUrl ? { url: bannerForm.imageUrl, publicId: bannerForm.imagePublicId || null } : null}
                  onNotify={toast}
                  onChange={(next) =>
                    setBannerForm((b) => ({
                      ...b,
                      imageUrl: next?.url || "",
                      imagePublicId: next?.publicId || "",
                    }))
                  }
                />
              </div>
              <input placeholder="Subtitle" value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <input placeholder="Badge Text (Right Card)" value={bannerForm.badgeText} onChange={(e) => setBannerForm({ ...bannerForm, badgeText: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <input placeholder="Button Link (e.g. /category/coffee)" value={bannerForm.ctaHref} onChange={(e) => setBannerForm({ ...bannerForm, ctaHref: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <select value={bannerForm.placement} onChange={(e) => setBannerForm({ ...bannerForm, placement: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm">
                <option value="HERO_CENTER">Hero Center Carousel</option>
                <option value="HERO_LEFT">Hero Left Card</option>
                <option value="HERO_RIGHT">Hero Right Card</option>
              </select>
              <input type="number" placeholder="Sort Order" value={bannerForm.sortOrder} onChange={(e) => setBannerForm({ ...bannerForm, sortOrder: e.target.value })} className="h-10 px-3 rounded-xl border border-brand-line bg-white text-sm" />
              <button type="submit" className="btn-gold h-10 rounded-xl text-xs font-bold">
                {editingBannerId ? "Save Banner Changes" : "+ Add Banner"}
              </button>
            </div>
          </form>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {banners.map((b) => (
              <div key={b.id} className={`rounded-2xl border bg-white p-4 flex justify-between items-start gap-3 ${b.isActive ? "border-brand-line" : "border-amber-200 bg-amber-50/30"}`}>
                <div className="flex gap-3 min-w-0">
                  {b.imageUrl && (
                    <img src={b.imageUrl} alt={b.title} className="w-16 h-16 rounded-xl object-cover border border-brand-line shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-sand text-brand-coffee">
                        {b.placement}
                      </span>
                      <span className="text-[10px] text-brand-muted">Order #{b.sortOrder}</span>
                      {!b.isActive && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-200 text-stone-700">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-brand-ink mt-1 truncate">{b.title}</p>
                    <p className="text-xs text-brand-muted line-clamp-2">{b.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => toggleBannerActive(b)}
                    className="p-1.5 rounded-lg text-brand-muted hover:bg-brand-cream hover:text-brand-ink"
                    title={b.isActive ? "Deactivate" : "Activate"}
                  >
                    {b.isActive ? <Eye className="w-4 h-4 text-emerald-700" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => {
                      setEditingBannerId(b.id);
                      setBannerForm({
                        title: b.title,
                        subtitle: b.subtitle || "",
                        eyebrow: b.eyebrow || "",
                        badgeText: b.badgeText || "",
                        ctaLabel: b.ctaLabel || "SHOP NOW",
                        ctaHref: b.ctaHref || "/products",
                        imageUrl: b.imageUrl || "",
                        imagePublicId: b.imagePublicId || "",
                        placement: b.placement,
                        sortOrder: String(b.sortOrder ?? 1),
                        isActive: Boolean(b.isActive),
                      });
                    }}
                    className="p-1.5 rounded-lg text-brand-coffee hover:bg-brand-cream"
                    title="Edit banner"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      await fetch(`/api/admin/banners?id=${b.id}`, { method: "DELETE" });
                      toast("Banner deleted");
                      syncStorefront();
                      loadTab("banners");
                    }}
                    className="p-1.5 rounded-lg text-brand-muted hover:text-red-600 hover:bg-red-50"
                    title="Delete banner"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {!loading && tab === "settings" && (
        <div className="rounded-2xl border border-brand-line bg-white p-6 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-brand-line">
            <h2 className="text-base font-bold text-brand-ink">Editable Store Content, Contact, Social & SEO</h2>
            <button onClick={saveSettings} className="btn-gold px-5 py-2 rounded-xl text-xs font-bold">
              Save All Settings
            </button>
          </div>
          <div className="rounded-xl bg-brand-warm border border-brand-line p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-ink">
              Website Logo (coorg-to-door/logos)
            </h3>
            <ImageUploader
              folder="logos"
              label="Storefront Logo"
              value={(() => {
                const logoUrl = settings.find((s) => s.key === "logo_url")?.value || "";
                const logoPublicId = settings.find((s) => s.key === "logo_public_id")?.value || "";
                return logoUrl ? { url: logoUrl, publicId: logoPublicId || null } : null;
              })()}
              onNotify={toast}
              onChange={(next) => {
                setSettings((prev) => {
                  const upsert = (
                    list: typeof prev,
                    key: string,
                    value: string,
                    label: string
                  ) => {
                    const idx = list.findIndex((item) => item.key === key);
                    if (idx >= 0) {
                      const copy = [...list];
                      copy[idx] = { ...copy[idx], value };
                      return copy;
                    }
                    return [...list, { key, value, label, group: "general" }];
                  };
                  let updated = upsert(prev, "logo_url", next?.url || "", "Website Logo URL");
                  updated = upsert(updated, "logo_public_id", next?.publicId || "", "Website Logo Public ID");
                  return updated;
                });
              }}
            />
            <p className="text-[11px] text-brand-muted">
              Click &ldquo;Save All Settings&rdquo; after uploading or removing your logo to publish it on the storefront.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {settings
              .filter((s) => s.key !== "logo_url" && s.key !== "logo_public_id")
              .map((s) => {
                const idx = settings.findIndex((item) => item.key === s.key);
                return (
                  <div key={s.key}>
                    <label className="block text-xs font-semibold text-brand-muted mb-1">
                      {s.label || s.key} <span className="uppercase text-[10px] text-brand-gold-dark">({s.group})</span>
                    </label>
                    <input
                      value={s.value}
                      onChange={(e) => {
                        const next = [...settings];
                        next[idx] = { ...s, value: e.target.value };
                        setSettings(next);
                      }}
                      className="w-full h-10 px-3 rounded-xl border border-brand-line text-sm"
                    />
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Custom Category Delete & Product Reassignment Modal */}
      {deleteCatModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-category-title"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-popover border border-brand-line space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {deleteCatModal.imageUrl ? (
                  <img
                    src={deleteCatModal.imageUrl}
                    alt={deleteCatModal.name}
                    className="w-12 h-12 rounded-full object-cover border border-brand-border bg-brand-cream shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-brand-sand border border-brand-border flex items-center justify-center text-sm font-bold text-brand-coffee shrink-0">
                    {deleteCatModal.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold-dark">
                    {deleteCatModal.linkedCount > 0 ? "Reassign Linked Products" : "Delete Empty Category"}
                  </p>
                  <h3 id="delete-category-title" className="text-lg font-bold text-brand-ink truncate">
                    {deleteCatModal.name}
                  </h3>
                  <p className="text-xs text-brand-muted">
                    /{deleteCatModal.slug} • {deleteCatModal.linkedCount} linked product
                    {deleteCatModal.linkedCount === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => !deleteCatModal.submitting && setDeleteCatModal(null)}
                className="p-1.5 hover:bg-brand-cream rounded-lg text-brand-muted"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {deleteCatModal.linkedCount > 0 ? (
              <div className="rounded-xl bg-brand-warm border border-brand-line p-4 space-y-3">
                <p className="text-sm text-brand-text leading-relaxed">
                  <strong className="text-brand-coffee">Option A — Reassign Products:</strong>{" "}
                  All <strong>{deleteCatModal.linkedCount}</strong> product(s) will be moved safely
                  with their names, images, prices, variants, stock, descriptions, and IDs intact.
                  No orders or purchase history will be affected.
                </p>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                    Move linked products to:
                  </label>
                  <select
                    value={deleteCatModal.reassignToId}
                    disabled={deleteCatModal.submitting}
                    onChange={(e) =>
                      setDeleteCatModal({ ...deleteCatModal, reassignToId: e.target.value })
                    }
                    className="w-full h-11 px-3 rounded-xl border border-brand-border bg-white text-sm font-medium focus:outline-none focus:border-brand-gold"
                  >
                    {categories.filter((c) => c.id !== deleteCatModal.id).length === 0 && (
                      <option value="">No other category available</option>
                    )}
                    {categories
                      .filter((c) => c.id !== deleteCatModal.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c._count?.products ?? 0} products)
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-brand-cream border border-brand-line p-4">
                <p className="text-sm text-brand-text leading-relaxed">
                  <strong className="text-brand-coffee">Option B — Delete Empty Category:</strong>{" "}
                  This category has no linked products and can be safely removed. It will disappear
                  immediately from navigation, filters, footer, and sitemap.
                </p>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={deleteCatModal.submitting}
                onClick={() => setDeleteCatModal(null)}
                className="px-4 py-2.5 rounded-xl border border-brand-line bg-white text-sm font-semibold text-brand-ink hover:bg-brand-cream"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  deleteCatModal.submitting ||
                  (deleteCatModal.linkedCount > 0 && !deleteCatModal.reassignToId)
                }
                onClick={confirmDeleteCategory}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-semibold transition"
              >
                {deleteCatModal.submitting
                  ? deleteCatModal.linkedCount > 0
                    ? "Reassigning & Deleting..."
                    : "Deleting..."
                  : deleteCatModal.linkedCount > 0
                  ? "Reassign & Delete Category"
                  : "Delete Empty Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
