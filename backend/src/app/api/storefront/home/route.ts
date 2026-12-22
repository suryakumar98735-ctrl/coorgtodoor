import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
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

    return NextResponse.json({ categories, banners, products, testimonials, settings });
  } catch (err) {
    console.error("[GET /api/storefront/home]", err);
    return NextResponse.json({ error: "Failed to load homepage data" }, { status: 500 });
  }
}
