import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getCurrentUser,
  getGuestCartToken,
  getOrCreateGuestCartToken,
} from "@/lib/auth";
import { cartAddSchema } from "@/lib/validation";

async function loadCart(where: { userId?: string; guestToken?: string }) {
  const items = await prisma.cartItem.findMany({
    where,
    orderBy: { createdAt: "asc" },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          category: { select: { name: true, slug: true } },
        },
      },
      variant: true,
    },
  });

  const formatted = items.map((item) => {
    const unitPrice = item.variant?.salePrice ?? item.product.salePrice;
    const regularPrice = item.variant?.regularPrice ?? item.product.regularPrice;
    const weight = item.variant?.weight ?? item.product.weight;
    const stockQty = item.variant?.stockQty ?? item.product.stockQty;
    return {
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      name: item.product.name,
      slug: item.product.slug,
      categoryName: item.product.category.name,
      variantLabel: item.variant?.label ?? weight,
      weight,
      sku: item.variant?.sku ?? item.product.sku,
      imageUrl: item.product.images[0]?.url ?? null,
      unitPrice,
      regularPrice,
      lineTotal: unitPrice * item.quantity,
      stockQty,
    };
  });

  const subtotal = formatted.reduce((sum, i) => sum + i.lineTotal, 0);
  const itemCount = formatted.reduce((sum, i) => sum + i.quantity, 0);
  const freeShippingThreshold = 999;
  const deliveryCharge = subtotal === 0 ? 0 : subtotal >= freeShippingThreshold ? 0 : 60;

  return {
    items: formatted,
    itemCount,
    subtotal,
    deliveryCharge,
    freeShippingThreshold,
    amountForFreeShipping: Math.max(0, freeShippingThreshold - subtotal),
    total: subtotal + deliveryCharge,
  };
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (user) {
      return NextResponse.json(await loadCart({ userId: user.id }));
    }
    const guestToken = await getGuestCartToken();
    if (!guestToken) {
      return NextResponse.json({
        items: [],
        itemCount: 0,
        subtotal: 0,
        deliveryCharge: 0,
        freeShippingThreshold: 999,
        amountForFreeShipping: 999,
        total: 0,
      });
    }
    return NextResponse.json(await loadCart({ guestToken, userId: undefined }));
  } catch (err) {
    console.error("[GET /api/cart]", err);
    return NextResponse.json({ error: "Failed to load cart" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = cartAddSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
    }

    const { productId, variantId, quantity } = parsed.data;
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true },
    });
    if (!product || product.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const resolvedVariantId =
      variantId || product.variants.find((v) => v.isDefault)?.id || product.variants[0]?.id || null;

    const maxStock = resolvedVariantId
      ? product.variants.find((v) => v.id === resolvedVariantId)?.stockQty ?? product.stockQty
      : product.stockQty;

    if (maxStock <= 0) {
      return NextResponse.json({ error: "This product is currently out of stock." }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (user) {
      const existing = await prisma.cartItem.findFirst({
        where: { userId: user.id, productId, variantId: resolvedVariantId },
      });
      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: Math.min(maxStock, existing.quantity + quantity) },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            userId: user.id,
            productId,
            variantId: resolvedVariantId,
            quantity: Math.min(maxStock, quantity),
          },
        });
      }
      return NextResponse.json(await loadCart({ userId: user.id }));
    }

    const guestToken = await getOrCreateGuestCartToken();
    const existing = await prisma.cartItem.findFirst({
      where: { guestToken, userId: null, productId, variantId: resolvedVariantId },
    });
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: Math.min(maxStock, existing.quantity + quantity) },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          guestToken,
          productId,
          variantId: resolvedVariantId,
          quantity: Math.min(maxStock, quantity),
        },
      });
    }
    return NextResponse.json(await loadCart({ guestToken }));
  } catch (err) {
    console.error("[POST /api/cart]", err);
    return NextResponse.json({ error: "Failed to add item to cart" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (user) {
      await prisma.cartItem.deleteMany({ where: { userId: user.id } });
    } else {
      const guestToken = await getGuestCartToken();
      if (guestToken) {
        await prisma.cartItem.deleteMany({ where: { guestToken } });
      }
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to clear cart" }, { status: 500 });
  }
}
