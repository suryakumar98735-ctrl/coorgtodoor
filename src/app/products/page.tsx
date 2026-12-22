import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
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
      title="All Wild Products"
      subtitle="Handpicked coffee, honey, spices, herbs, nuts, essential oils & gift packs from Coorg."
      products={products.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() }))}
      categories={categories}
      initialCategory={sp.category || "all"}
      initialSort={sp.sort || "popular"}
    />
  );
}
