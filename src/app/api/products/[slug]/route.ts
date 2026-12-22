import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { isDefault: "desc" } },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            authorName: true,
            rating: true,
            title: true,
            comment: true,
            isVerifiedPurchase: true,
            createdAt: true,
          },
        },
      },
    });

    if (!product || product.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      take: 4,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { isDefault: "desc" } },
      },
    });

    return NextResponse.json({ product, related });
  } catch (err) {
    console.error("[GET /api/products/[slug]]", err);
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}
