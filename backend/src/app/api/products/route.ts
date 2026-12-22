import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isMongoDatabase } from "@/lib/object-id";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const inStockOnly = searchParams.get("inStock") === "true";
    const featured = searchParams.get("featured") === "true";
    const inDemand = searchParams.get("inDemand") === "true";
    const bestSeller = searchParams.get("bestSeller") === "true";
    const newArrival = searchParams.get("newArrival") === "true";
    const sort = searchParams.get("sort") || "popular";
    const limit = Math.min(Number(searchParams.get("limit") || 100), 100);

    const where: Record<string, unknown> = { status: "PUBLISHED" };

    if (category && category !== "all" && category !== "for-you") {
      where.category = { slug: category };
    }
    if (q) {
      const textFilter = isMongoDatabase()
        ? { contains: q, mode: "insensitive" }
        : { contains: q };
      where.OR = [
        { name: textFilter },
        { shortDesc: textFilter },
        { description: textFilter },
        { category: { name: textFilter } },
      ];
    }
    if (minPrice > 0 || maxPrice > 0) {
      const priceFilter: Record<string, number> = {};
      if (minPrice > 0) priceFilter.gte = minPrice;
      if (maxPrice > 0) priceFilter.lte = maxPrice;
      where.salePrice = priceFilter;
    }
    if (inStockOnly) {
      where.stockQty = { gt: 0 };
    }
    if (featured) where.isFeatured = true;
    if (inDemand) where.isInDemand = true;
    if (bestSeller) where.isBestSeller = true;
    if (newArrival) where.isNewArrival = true;

    let orderBy: Record<string, "asc" | "desc"> = { salesCount: "desc" };
    if (sort === "price_asc") orderBy = { salePrice: "asc" };
    else if (sort === "price_desc") orderBy = { salePrice: "desc" };
    else if (sort === "newest") orderBy = { createdAt: "desc" };
    else if (sort === "rating") orderBy = { ratingAvg: "desc" };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { isDefault: "desc" } },
      },
    });

    return NextResponse.json({ products, count: products.length });
  } catch (err) {
    console.error("[GET /api/products]", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}
