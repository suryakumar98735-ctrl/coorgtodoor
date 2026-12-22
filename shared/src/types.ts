export interface SharedUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN" | "SUPER_ADMIN" | string;
  isActive: boolean;
  emailVerifiedAt: string | null;
  createdAt?: string;
}

export interface SharedCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: { products: number };
}

export interface SharedProductImage {
  id: string;
  url: string;
  altText?: string | null;
  sortOrder?: number;
}

export interface SharedProductVariant {
  id: string;
  label: string;
  sku: string;
  weight: string;
  regularPrice: number;
  salePrice: number;
  stockQty: number;
  isDefault: boolean;
}

export interface SharedProduct {
  id: string;
  name: string;
  slug: string;
  shortDesc?: string | null;
  description: string;
  categoryId: string;
  regularPrice: number;
  salePrice: number;
  discountPct: number;
  sku: string;
  weight: string;
  stockQty: number;
  lowStockThreshold?: number;
  stockStatus: string;
  ingredients?: string | null;
  benefits?: string | null;
  origin?: string | null;
  storageInstructions?: string | null;
  isFeatured?: boolean;
  isInDemand?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  status: string;
  ratingAvg: number;
  ratingCount: number;
  salesCount?: number;
  createdAt?: string;
  category?: { id?: string; name: string; slug: string };
  images: SharedProductImage[];
  variants?: SharedProductVariant[];
}

export interface SharedBanner {
  id: string;
  title: string;
  subtitle: string | null;
  eyebrow: string | null;
  badgeText: string | null;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string | null;
  placement: string;
  theme: string;
  sortOrder: number;
  isActive: boolean;
}

export interface SharedTestimonial {
  id: string;
  name: string;
  location: string;
  rating: number;
  quote: string;
  isActive: boolean;
  sortOrder: number;
}

export interface SharedSiteSetting {
  key: string;
  value: string;
  group: string;
  label?: string | null;
}

export interface SharedOrderSummary {
  id: string;
  orderNumber: string;
  invoiceNumber?: string;
  customerName: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
}

export interface DeliveryCity {
  city: string;
  state: string;
  pincode: string;
}
