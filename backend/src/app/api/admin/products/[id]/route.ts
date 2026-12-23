import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { calcDiscountPct, computeStockStatus } from "@/lib/utils";
import { revalidateStorefront } from "@/lib/revalidate";
import { isValidObjectId } from "@/lib/object-id";
import { safeDeleteCloudinaryAsset } from "@/lib/cloudinary";

function handleAuthError(e: unknown) {
  const msg = (e as Error).message;
  return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }
  const { id } = await context.params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true },
  });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const existing = await prisma.product.findUnique({
      where: { id },
      include: { category: { select: { slug: true } }, images: true, variants: true },
    });
    if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    const body = await req.json();
    const regularPrice = body.regularPrice !== undefined ? Number(body.regularPrice) : existing.regularPrice;
    const salePrice = body.salePrice !== undefined ? Number(body.salePrice) : existing.salePrice;
    const stockQty = body.stockQty !== undefined ? Math.max(0, Number(body.stockQty)) : existing.stockQty;
    const threshold =
      body.lowStockThreshold !== undefined ? Number(body.lowStockThreshold) : existing.lowStockThreshold;

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: body.name ?? existing.name,
        shortDesc: body.shortDesc !== undefined ? body.shortDesc : existing.shortDesc,
        description: body.description ?? existing.description,
        categoryId: body.categoryId ?? existing.categoryId,
        regularPrice,
        salePrice,
        discountPct: calcDiscountPct(regularPrice, salePrice),
        sku: body.sku ? String(body.sku).toUpperCase() : existing.sku,
        weight: body.weight ?? existing.weight,
        stockQty,
        lowStockThreshold: threshold,
        stockStatus: computeStockStatus(stockQty, threshold),
        ingredients: body.ingredients !== undefined ? body.ingredients : existing.ingredients,
        benefits: body.benefits !== undefined ? body.benefits : existing.benefits,
        origin: body.origin !== undefined ? body.origin : existing.origin,
        storageInstructions:
          body.storageInstructions !== undefined ? body.storageInstructions : existing.storageInstructions,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
        isInDemand: body.isInDemand !== undefined ? Boolean(body.isInDemand) : existing.isInDemand,
        isBestSeller: body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : existing.isBestSeller,
        isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : existing.isNewArrival,
        status: body.status === "DRAFT" || body.status === "PUBLISHED" ? body.status : existing.status,
      },
      include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true },
    });

    if (Array.isArray(body.images)) {
      const nextImages = body.images
        .filter((img: any) => typeof img?.url === "string" && img.url.trim())
        .map((img: any, idx: number) => ({
          productId: id,
          url: String(img.url).trim(),
          publicId: typeof img.publicId === "string" && img.publicId.trim() ? img.publicId.trim() : null,
          altText: updated.name,
          sortOrder: idx,
        }));
      const keptPublicIds = new Set(nextImages.map((img: { publicId: string | null }) => img.publicId).filter(Boolean));
      const removedImages = existing.images.filter((img) => img.publicId && !keptPublicIds.has(img.publicId));

      await prisma.productImage.deleteMany({ where: { productId: id } });
      if (nextImages.length > 0) {
        await prisma.productImage.createMany({ data: nextImages });
      }
      await Promise.all(removedImages.map((img) => safeDeleteCloudinaryAsset(img.publicId)));
    } else if (Array.isArray(body.imageUrls)) {
      const existingByUrl = new Map(existing.images.map((img) => [img.url, img.publicId]));
      const urls = body.imageUrls.filter((u: unknown) => typeof u === "string" && u.trim()).map((u: string) => u.trim());
      const nextPublicIds = new Set(urls.map((u: string) => existingByUrl.get(u)).filter(Boolean));
      const removedImages = existing.images.filter((img) => img.publicId && !nextPublicIds.has(img.publicId));

      await prisma.productImage.deleteMany({ where: { productId: id } });
      if (urls.length > 0) {
        await prisma.productImage.createMany({
          data: urls.map((url: string, idx: number) => ({
            productId: id,
            url,
            publicId: existingByUrl.get(url) ?? null,
            altText: updated.name,
            sortOrder: idx,
          })),
        });
      }
      await Promise.all(removedImages.map((img) => safeDeleteCloudinaryAsset(img.publicId)));
    }

    // Sync default variant so Product Detail, Cart, and Checkout ALWAYS reflect updated price/stock/weight
    const defaultVariant =
      existing.variants.find((v) => v.isDefault) || existing.variants[0];
    if (defaultVariant) {
      await prisma.productVariant.update({
        where: { id: defaultVariant.id },
        data: {
          regularPrice,
          salePrice,
          stockQty,
          weight: body.weight ?? existing.weight,
          label:
            existing.variants.length === 1
              ? body.weight ?? defaultVariant.label
              : defaultVariant.label,
        },
      });
    }

    const refreshed = await prisma.product.findUnique({
      where: { id },
      include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true },
    });

    revalidateStorefront({
      productSlug: refreshed?.slug ?? existing.slug,
      categorySlug: refreshed?.category?.slug,
    });
    if (existing.category?.slug && refreshed?.category?.slug !== existing.category.slug) {
      revalidateStorefront({ categorySlug: existing.category.slug });
    }

    return NextResponse.json({ product: refreshed });
  } catch (err) {
    console.error("[PATCH /api/admin/products/[id]]", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }
  const { id } = await context.params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { slug: true } }, images: true },
  });
  if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  await prisma.product.delete({ where: { id } });
  await Promise.all(existing.images.map((img) => safeDeleteCloudinaryAsset(img.publicId)));
  revalidateStorefront({
    productSlug: existing.slug,
    categorySlug: existing.category?.slug,
  });
  return NextResponse.json({ success: true });
}
