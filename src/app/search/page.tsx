import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        ...(q
          ? {
              OR: [
                { name: { contains: q } },
                { shortDesc: { contains: q } },
                { description: { contains: q } },
                { category: { name: { contains: q } } },
              ],
            }
          : {}),
      },
      orderBy: { salesCount: "desc" },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { isDefault: "desc" } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  return (
    <CatalogBrowser
      title={q ? `Search Results` : "All Products"}
      searchQuery={q}
      products={products.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() }))}
      categories={categories}
    />
  );
}
