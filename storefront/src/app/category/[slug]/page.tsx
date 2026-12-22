import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { fetchBackend } from "@/lib/backend";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [catRes, prodRes] = await Promise.all([
    fetchBackend<{ categories: any[] }>("/api/categories", { categories: [] }),
    fetchBackend<{ products: any[] }>("/api/products", { products: [] }),
  ]);

  const category = catRes.categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <CatalogBrowser
      title={category.name}
      subtitle={category.description || `Pure wild ${category.name.toLowerCase()} from Coorg estates.`}
      products={prodRes.products}
      categories={catRes.categories}
      initialCategory={category.slug}
    />
  );
}
