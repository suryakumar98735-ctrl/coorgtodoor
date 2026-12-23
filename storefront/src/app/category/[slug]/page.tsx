import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { fetchBackend } from "@/lib/backend";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const catRes = await fetchBackend<{ categories: any[] }>("/api/categories", { categories: [] });
  const category = catRes.categories.find((c) => c.slug === slug);
  if (!category) {
    return {
      title: "Category Not Found | Coorg To Door",
    };
  }
  const title = `${category.name} — Wild Products from Coorg | Coorg To Door`;
  const description =
    category.description ||
    `Shop pure wild ${category.name.toLowerCase()} directly from Coorg estates at Coorg To Door.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/category/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/category/${slug}`,
      type: "website",
    },
  };
}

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
