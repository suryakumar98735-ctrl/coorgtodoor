import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, categories, products] = await Promise.all([
    prisma.category.findUnique({ where: { slug } }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { salesCount: "desc" },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { isDefault: "desc" } },
      },
    }),
  ]);

  if (!category) notFound();

  return (
    <CatalogBrowser
      title={category.name}
      subtitle={category.description || `Pure wild ${category.name.toLowerCase()} from Coorg estates.`}
      products={products.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() }))}
      categories={categories}
      initialCategory={category.slug}
    />
  );
}
