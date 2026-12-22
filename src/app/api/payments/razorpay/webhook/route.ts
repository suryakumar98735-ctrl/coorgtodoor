import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/razorpay";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";

    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType: string = event.event || "";

    if (eventType === "payment.captured") {
      const payment = event.payload?.payment?.entity;
      if (payment?.order_id) {
        const record = await prisma.payment.findFirst({
          where: { razorpayOrderId: payment.order_id },
        });
        if (record && record.status !== "PAID") {
          await prisma.$transaction([
            prisma.payment.updateMany({
              where: { id: record.id, status: { not: "PAID" } },
              data: {
                razorpayPaymentId: payment.id,
                method: payment.method?.toUpperCase() || record.method,
                status: "PAID",
                rawPayload: rawBody,
              },
            }),
            prisma.order.updateMany({
              where: { id: record.orderId, paymentStatus: { not: "PAID" } },
              data: { paymentStatus: "PAID", status: "CONFIRMED" },
            }),
          ]);
        }
      }
    } else if (eventType === "payment.failed") {
      const payment = event.payload?.payment?.entity;
      if (payment?.order_id) {
        const record = await prisma.payment.findFirst({
          where: { razorpayOrderId: payment.order_id },
        });
        // Never allow a delayed failed webhook to downgrade an already PAID order
        if (record && record.status !== "PAID") {
          await prisma.$transaction([
            prisma.payment.updateMany({
              where: { id: record.id, status: { not: "PAID" } },
              data: {
                status: "FAILED",
                failureReason: payment.error_description || "Payment failed",
                rawPayload: rawBody,
              },
            }),
            prisma.order.updateMany({
              where: { id: record.orderId, paymentStatus: { not: "PAID" } },
              data: { paymentStatus: "FAILED" },
            }),
          ]);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[POST /api/payments/razorpay/webhook]", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
