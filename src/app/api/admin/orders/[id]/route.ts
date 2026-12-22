import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { safeJsonParse, ORDER_STATUS_LABELS } from "@/lib/utils";
import { logNotification } from "@/lib/notifications";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch (e) {
    const msg = (e as Error).message;
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }

  const { id } = await context.params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const body = await req.json();
  const nextStatus = typeof body.status === "string" ? body.status : order.status;
  const nextPaymentStatus = typeof body.paymentStatus === "string" ? body.paymentStatus : order.paymentStatus;
  const note =
    typeof body.trackingNote === "string" && body.trackingNote.trim()
      ? body.trackingNote.trim()
      : `Status updated to ${ORDER_STATUS_LABELS[nextStatus] || nextStatus}`;

  const history = safeJsonParse<Array<{ status: string; note: string; timestamp: string }>>(
    order.trackingHistory,
    []
  );
  if (nextStatus !== order.status || body.trackingNote) {
    history.push({ status: nextStatus, note, timestamp: new Date().toISOString() });
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: nextStatus,
      paymentStatus: nextStatus === "REFUNDED" ? "REFUNDED" : nextPaymentStatus,
      trackingNote: note,
      trackingHistory: JSON.stringify(history),
      estimatedDelivery: body.estimatedDelivery ?? order.estimatedDelivery,
    },
    include: { items: true, payments: true },
  });

  if (nextStatus === "REFUNDED") {
    await prisma.payment.updateMany({
      where: { orderId: id },
      data: {
        status: "REFUNDED",
        refundAmount: order.totalAmount,
        refundId: `rfnd_${Date.now()}`,
      },
    });
  }

  await logNotification({
    orderId: updated.id,
    channel: "EMAIL",
    recipient: updated.customerEmail,
    subject: `Order Update (${ORDER_STATUS_LABELS[nextStatus] || nextStatus}) — ${updated.orderNumber}`,
    body: `Hello ${updated.customerName}, ${note}`,
  });

  return NextResponse.json({ order: updated });
}
