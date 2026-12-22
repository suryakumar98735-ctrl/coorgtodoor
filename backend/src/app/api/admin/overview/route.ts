import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
  } catch (e) {
    const msg = (e as Error).message;
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }

  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    paidOrders,
    recentOrders,
    contactMessagesCount,
    newsletterCount,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({
      where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING", "PACKED"] } },
    }),
    prisma.order.count({ where: { status: "DELIVERED" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count(),
    prisma.product.findMany({
      where: { stockQty: { lte: 12 } },
      orderBy: { stockQty: "asc" },
      take: 10,
      select: { id: true, name: true, sku: true, stockQty: true, lowStockThreshold: true, stockStatus: true },
    }),
    prisma.order.findMany({
      where: {
        OR: [{ paymentStatus: "PAID" }, { status: "DELIVERED" }],
      },
      select: { totalAmount: true, createdAt: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        totalAmount: true,
        status: true,
        paymentMethod: true,
        paymentStatus: true,
        createdAt: true,
      },
    }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.newsletterSubscriber.count(),
  ]);

  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return NextResponse.json({
    stats: {
      totalRevenue,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalCustomers,
      totalProducts,
      lowStockCount: lowStockProducts.length,
      contactMessagesCount,
      newsletterCount,
    },
    lowStockProducts,
    recentOrders,
  });
}
