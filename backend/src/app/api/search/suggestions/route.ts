import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  if (q.length < 2) {
    return NextResponse.json({ products: [], categories: [] });
  }

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ name: { contains: q } }, { shortDesc: { contains: q } }],
      },
      take: 6,
      select: {
        id: true,
        name: true,
        slug: true,
        salePrice: true,
        weight: true,
        images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true, name: { contains: q } },
      take: 4,
      select: { id: true, name: true, slug: true },
    }),
  ]);

  return NextResponse.json({ products, categories });
}
