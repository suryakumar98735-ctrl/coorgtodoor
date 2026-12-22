import { CatalogBrowser } from "@/components/CatalogBrowser";
import { fetchBackend } from "@/lib/backend";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";

  const [prodRes, catRes] = await Promise.all([
    fetchBackend<{ products: any[] }>(
      `/api/products${q ? `?q=${encodeURIComponent(q)}` : ""}`,
      { products: [] }
    ),
    fetchBackend<{ categories: any[] }>("/api/categories", { categories: [] }),
  ]);

  return (
    <CatalogBrowser
      title={q ? "Search Results" : "All Products"}
      searchQuery={q}
      products={prodRes.products}
      categories={catRes.categories}
    />
  );
}
