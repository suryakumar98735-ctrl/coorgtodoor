import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema } from "@/lib/validation";
import { calcDiscountPct, computeStockStatus, slugify } from "@/lib/utils";
import { revalidateStorefront } from "@/lib/revalidate";

function handleAuthError(e: unknown) {
  const msg = (e as Error).message;
  return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
}

export async function GET() {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" } },
      variants: true,
    },
  });
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse({
      ...body,
      regularPrice: Number(body.regularPrice),
      salePrice: Number(body.salePrice),
      stockQty: Number(body.stockQty ?? 0),
      lowStockThreshold: Number(body.lowStockThreshold ?? 10),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.slug || d.name);
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const discountPct = calcDiscountPct(d.regularPrice, d.salePrice);
    const stockStatus = computeStockStatus(d.stockQty, d.lowStockThreshold);

    const normalizedImages =
      Array.isArray(d.images) && d.images.length > 0
        ? d.images
            .filter((img) => img.url?.trim())
            .map((img, idx) => ({
              url: img.url.trim(),
              publicId: img.publicId?.trim() || null,
              altText: d.name,
              sortOrder: idx,
            }))
        : (d.imageUrls || [])
            .filter(Boolean)
            .map((url, idx) => ({
              url: url.trim(),
              publicId: null,
              altText: d.name,
              sortOrder: idx,
            }));

    const created = await prisma.product.create({
      data: {
        name: d.name,
        slug,
        shortDesc: d.shortDesc || null,
        description: d.description,
        categoryId: d.categoryId,
        regularPrice: d.regularPrice,
        salePrice: d.salePrice,
        discountPct,
        sku: d.sku.toUpperCase(),
        weight: d.weight,
        stockQty: d.stockQty,
        lowStockThreshold: d.lowStockThreshold,
        stockStatus,
        ingredients: d.ingredients || null,
        benefits: d.benefits || null,
        origin: d.origin || "Coorg (Kodagu), Western Ghats, Karnataka",
        storageInstructions: d.storageInstructions || null,
        isFeatured: d.isFeatured,
        isInDemand: d.isInDemand,
        isBestSeller: d.isBestSeller,
        isNewArrival: d.isNewArrival,
        status: d.status,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
        images: {
          create: normalizedImages,
        },
        variants: {
          create: [
            {
              label: d.weight,
              sku: `${d.sku.toUpperCase()}-STD`,
              weight: d.weight,
              regularPrice: d.regularPrice,
              salePrice: d.salePrice,
              stockQty: d.stockQty,
              isDefault: true,
            },
          ],
        },
      },
      include: { category: true, images: true, variants: true },
    });

    revalidateStorefront({
      productSlug: created.slug,
      categorySlug: created.category?.slug,
    });
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/products]", err);
    return NextResponse.json({ error: "Failed to create product. Check unique SKU." }, { status: 500 });
  }
}
