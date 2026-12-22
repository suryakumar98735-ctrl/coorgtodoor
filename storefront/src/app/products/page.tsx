import { CatalogBrowser } from "@/components/CatalogBrowser";
import { fetchBackend } from "@/lib/backend";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const [prodRes, catRes] = await Promise.all([
    fetchBackend<{ products: any[] }>("/api/products", { products: [] }),
    fetchBackend<{ categories: any[] }>("/api/categories", { categories: [] }),
  ]);

  return (
    <CatalogBrowser
      title="All Wild Products"
      subtitle="Handpicked coffee, honey, spices, herbs, nuts, essential oils & gift packs from Coorg."
      products={prodRes.products}
      categories={catRes.categories}
      initialCategory={sp.category || "all"}
      initialSort={sp.sort || "popular"}
    />
  );
}
