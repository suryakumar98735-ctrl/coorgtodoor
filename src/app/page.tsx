import { prisma } from "@/lib/prisma";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, banners, products, testimonials, settingsRows] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true, imageUrl: true },
    }),
    prisma.banner.findMany({
      where: { isActive: true },
      orderBy: [{ placement: "asc" }, { sortOrder: "asc" }],
    }),
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ isInDemand: "desc" }, { salesCount: "desc" }],
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { isDefault: "desc" } },
      },
    }),
    prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.siteSetting.findMany(),
  ]);

  const settings: Record<string, string> = {};
  for (const r of settingsRows) settings[r.key] = r.value;

  return (
    <HomeClient
      categories={categories}
      banners={banners}
      products={products}
      testimonials={testimonials}
      eyebrow={settings.hero_eyebrow || "FROM OUR FOREST TO YOUR HOME"}
    />
  );
}
