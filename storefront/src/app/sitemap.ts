import type { MetadataRoute } from "next";
import { fetchBackend } from "@/lib/backend";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.coorgtodoor.com";
  const staticRoutes = [
    "",
    "/products",
    "/about",
    "/contact",
    "/faq",
    "/track-order",
    "/privacy-policy",
    "/terms",
    "/returns",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  const [catRes, prodRes] = await Promise.all([
    fetchBackend<{ categories: Array<{ slug: string }> }>("/api/categories", { categories: [] }),
    fetchBackend<{ products: Array<{ slug: string; updatedAt?: string }> }>("/api/products", {
      products: [],
    }),
  ]);

  const categoryRoutes = catRes.categories.map((c) => ({
    url: `${baseUrl}/category/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  const productRoutes = prodRes.products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
