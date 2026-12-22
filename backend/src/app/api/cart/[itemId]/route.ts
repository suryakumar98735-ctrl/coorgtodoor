import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getGuestCartToken } from "@/lib/auth";
import { cartUpdateSchema } from "@/lib/validation";

async function canAccessItem(itemId: string) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { product: true, variant: true },
  });
  if (!item) return null;

  const user = await getCurrentUser();
  if (user && item.userId === user.id) return item;

  const guestToken = await getGuestCartToken();
  if (guestToken && item.guestToken === guestToken && !item.userId) return item;

  return null;
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await context.params;
    const item = await canAccessItem(itemId);
    if (!item) {
      return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = cartUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }

    const maxStock = item.variant?.stockQty ?? item.product.stockQty;
    const qty = Math.min(Math.max(1, parsed.data.quantity), Math.max(1, maxStock));

    const updated = await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: qty },
    });
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("[PATCH /api/cart/[itemId]]", err);
    return NextResponse.json({ error: "Failed to update cart item" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await context.params;
    const item = await canAccessItem(itemId);
    if (!item) {
      return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
    }

    await prisma.cartItem.delete({ where: { id: itemId } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/cart/[itemId]]", err);
    return NextResponse.json({ error: "Failed to remove item" }, { status: 500 });
  }
}
