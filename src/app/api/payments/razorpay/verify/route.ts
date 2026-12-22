import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getGuestCartToken } from "@/lib/auth";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { computeStockStatus, safeJsonParse } from "@/lib/utils";
import { logNotification } from "@/lib/notifications";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      orderNumber,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      method,
    } = body as {
      orderNumber: string;
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      method?: string;
    };

    if (!orderNumber || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing payment verification fields." }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true, payments: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const isValid = verifyRazorpaySignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!isValid) {
      if (order.paymentStatus !== "PAID") {
        await prisma.$transaction([
          prisma.payment.updateMany({
            where: { orderId: order.id, razorpayOrderId: razorpay_order_id, status: { not: "PAID" } },
            data: { status: "FAILED", failureReason: "Signature verification failed" },
          }),
          prisma.order.updateMany({
            where: { id: order.id, paymentStatus: { not: "PAID" } },
            data: { paymentStatus: "FAILED" },
          }),
        ]);
      }
      return NextResponse.json(
        { error: "Payment verification failed. Order has NOT been marked as paid." },
        { status: 400 }
      );
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ success: true, orderNumber: order.orderNumber, duplicate: true });
    }

    const history = safeJsonParse<Array<{ status: string; note: string; timestamp: string }>>(
      order.trackingHistory,
      []
    );
    history.push({
      status: "CONFIRMED",
      note: `Payment verified (${razorpay_payment_id})`,
      timestamp: new Date().toISOString(),
    });

    // Atomic conditional transition prevents double stock deduction under concurrent calls
    const transitioned = await prisma.$transaction(async (tx) => {
      const claim = await tx.order.updateMany({
        where: { id: order.id, paymentStatus: { not: "PAID" } },
        data: {
          status: "CONFIRMED",
          paymentStatus: "PAID",
          trackingNote: `Payment verified (${razorpay_payment_id})`,
          trackingHistory: JSON.stringify(history),
        },
      });

      if (claim.count === 0) {
        return false;
      }

      await tx.payment.updateMany({
        where: { orderId: order.id, razorpayOrderId: razorpay_order_id },
        data: {
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          method: method || order.paymentMethod,
          status: "PAID",
        },
      });

      // Deduct stock once after payment is verified
      for (const item of order.items) {
        if (item.productId) {
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (prod) {
            const newQty = Math.max(0, prod.stockQty - item.quantity);
            await tx.product.update({
              where: { id: prod.id },
              data: {
                stockQty: newQty,
                stockStatus: computeStockStatus(newQty, prod.lowStockThreshold),
                salesCount: { increment: item.quantity },
              },
            });
          }
        }
        if (item.variantId) {
          await tx.productVariant
            .update({
              where: { id: item.variantId },
              data: { stockQty: { decrement: item.quantity } },
            })
            .catch(() => {});
        }
      }

      return true;
    });

    if (!transitioned) {
      return NextResponse.json({ success: true, orderNumber: order.orderNumber, duplicate: true });
    }

    // Clear cart
    const user = await getCurrentUser();
    const guestToken = await getGuestCartToken();
    if (user) {
      await prisma.cartItem.deleteMany({ where: { userId: user.id } });
    } else if (guestToken) {
      await prisma.cartItem.deleteMany({ where: { guestToken } });
    }

    await logNotification({
      orderId: order.id,
      channel: "EMAIL",
      recipient: order.customerEmail,
      subject: `Payment Confirmed — ${order.orderNumber}`,
      body: `We received your payment of ₹${order.totalAmount} (Ref: ${razorpay_payment_id}). Your Coorg To Door order ${order.orderNumber} is now confirmed!`,
    });

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      paymentId: razorpay_payment_id,
    });
  } catch (err) {
    console.error("[POST /api/payments/razorpay/verify]", err);
    return NextResponse.json({ error: "Payment verification error" }, { status: 500 });
  }
}
