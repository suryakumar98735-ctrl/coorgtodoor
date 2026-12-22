import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getGuestCartToken } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validation";
import {
  computeStockStatus,
  generateInvoiceNumber,
  generateOrderNumber,
} from "@/lib/utils";
import {
  createRazorpayOrder,
  getRazorpayPublicKey,
  isRazorpayLiveConfigured,
  signTestPayment,
} from "@/lib/razorpay";
import { logNotification } from "@/lib/notifications";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please fill all required fields." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const guestToken = await getGuestCartToken();

    const cartWhere = user ? { userId: user.id } : guestToken ? { guestToken, userId: null } : null;
    if (!cartWhere) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const cartItems = await prisma.cartItem.findMany({
      where: cartWhere,
      include: {
        product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } },
        variant: true,
      },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    // Check stock availability
    for (const ci of cartItems) {
      const available = ci.variant?.stockQty ?? ci.product.stockQty;
      if (available < ci.quantity) {
        return NextResponse.json(
          { error: `Only ${available} left in stock for ${ci.product.name}.` },
          { status: 400 }
        );
      }
    }

    const data = parsed.data;
    const subtotal = cartItems.reduce((sum, ci) => {
      const unitPrice = ci.variant?.salePrice ?? ci.product.salePrice;
      return sum + unitPrice * ci.quantity;
    }, 0);

    // Validate coupon server-side
    let discountAmount = 0;
    let appliedCouponCode: string | null = null;
    if (data.couponCode) {
      const code = data.couponCode.toUpperCase();
      const coupon = await prisma.coupon.findUnique({ where: { code } });
      if (
        coupon &&
        coupon.isActive &&
        (!coupon.expiresAt || coupon.expiresAt >= new Date()) &&
        (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit) &&
        subtotal >= coupon.minOrderValue
      ) {
        discountAmount =
          coupon.discountType === "PERCENT"
            ? (subtotal * coupon.discountValue) / 100
            : coupon.discountValue;
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
        discountAmount = Math.min(Math.round(discountAmount), subtotal);
        appliedCouponCode = coupon.code;
      }
    }

    // Delivery charge calculation from DeliveryLocation table
    const loc = await prisma.deliveryLocation.findUnique({
      where: { pincode: data.pincode },
    });
    const freeAbove = loc?.freeAboveAmount ?? 999;
    const baseFee = loc?.deliveryFee ?? (data.pincode.startsWith("56") || data.pincode.startsWith("57") ? 50 : 70);
    const deliveryCharge = subtotal - discountAmount >= freeAbove ? 0 : baseFee;
    const totalAmount = Math.max(0, subtotal - discountAmount + deliveryCharge);
    const estimatedDelivery = loc?.estimatedDays ?? "3-5 business days";

    const orderNumber = generateOrderNumber();
    const invoiceNumber = generateInvoiceNumber();
    const isCod = data.paymentMethod === "COD";

    const initialHistory = [
      {
        status: isCod ? "CONFIRMED" : "PENDING",
        note: isCod ? "Order placed (Cash on Delivery)" : "Order created, awaiting payment verification",
        timestamp: new Date().toISOString(),
      },
    ];

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          invoiceNumber,
          userId: user?.id ?? null,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          shippingAddress: JSON.stringify({
            line1: data.line1,
            line2: data.line2 || "",
            city: data.city,
            state: data.state,
            pincode: data.pincode,
          }),
          deliveryCity: data.city,
          deliveryState: data.state,
          deliveryPincode: data.pincode,
          subtotal,
          discountAmount,
          deliveryCharge,
          totalAmount,
          couponCode: appliedCouponCode,
          status: isCod ? "CONFIRMED" : "PENDING",
          paymentMethod: data.paymentMethod,
          paymentStatus: "PENDING",
          trackingNote: initialHistory[0].note,
          trackingHistory: JSON.stringify(initialHistory),
          estimatedDelivery,
          notes: data.notes || null,
          items: {
            create: cartItems.map((ci) => {
              const unitPrice = ci.variant?.salePrice ?? ci.product.salePrice;
              return {
                productId: ci.productId,
                variantId: ci.variantId,
                productName: ci.product.name,
                variantLabel: ci.variant?.label ?? ci.product.weight,
                imageUrl: ci.product.images[0]?.url ?? null,
                sku: ci.variant?.sku ?? ci.product.sku,
                unitPrice,
                quantity: ci.quantity,
                lineTotal: unitPrice * ci.quantity,
              };
            }),
          },
        },
        include: { items: true },
      });

      if (appliedCouponCode) {
        await tx.coupon.update({
          where: { code: appliedCouponCode },
          data: { usedCount: { increment: 1 } },
        });
      }

      if (isCod) {
        // Deduct stock immediately for COD confirmed orders
        for (const ci of cartItems) {
          const newProductQty = Math.max(0, ci.product.stockQty - ci.quantity);
          await tx.product.update({
            where: { id: ci.productId },
            data: {
              stockQty: newProductQty,
              stockStatus: computeStockStatus(newProductQty, ci.product.lowStockThreshold),
              salesCount: { increment: ci.quantity },
            },
          });
          if (ci.variantId) {
            await tx.productVariant.update({
              where: { id: ci.variantId },
              data: { stockQty: { decrement: ci.quantity } },
            });
          }
        }
        await tx.payment.create({
          data: {
            orderId: created.id,
            provider: "COD",
            amount: totalAmount,
            currency: "INR",
            method: "COD",
            status: "PENDING",
          },
        });
        await tx.cartItem.deleteMany({ where: cartWhere });
      }

      return created;
    });

    if (isCod) {
      await logNotification({
        orderId: order.id,
        channel: "EMAIL",
        recipient: order.customerEmail,
        subject: `Order Confirmed — ${order.orderNumber}`,
        body: `Thank you ${order.customerName}! Your COD order ${order.orderNumber} for ₹${totalAmount} is confirmed.`,
      });
      await logNotification({
        orderId: order.id,
        channel: "EMAIL",
        recipient: process.env.SEED_ADMIN_EMAIL || "admin@coorgtodoor.in",
        subject: `New Order Received — ${order.orderNumber}`,
        body: `New COD order ${order.orderNumber} from ${order.customerName} worth ₹${totalAmount}.`,
      });

      return NextResponse.json({
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
          paymentMethod: "COD",
          status: order.status,
        },
        requiresPayment: false,
      });
    }

    // Create Razorpay order server-side
    const rzpOrder = await createRazorpayOrder({
      amountInRupees: totalAmount,
      receipt: order.orderNumber,
      notes: { orderNumber: order.orderNumber, customerEmail: order.customerEmail },
    });

    await prisma.payment.create({
      data: {
        orderId: order.id,
        provider: "RAZORPAY",
        razorpayOrderId: rzpOrder.id,
        amount: totalAmount,
        currency: "INR",
        method: data.paymentMethod,
        status: "PENDING",
      },
    });

    const testPaymentId = rzpOrder.simulated ? `pay_test_${order.orderNumber.replace(/[^A-Z0-9]/g, "")}` : null;
    const testSignature =
      rzpOrder.simulated && testPaymentId ? signTestPayment(rzpOrder.id, testPaymentId) : null;

    return NextResponse.json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        paymentMethod: data.paymentMethod,
        status: order.status,
      },
      requiresPayment: true,
      razorpay: {
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: getRazorpayPublicKey(),
        liveMode: isRazorpayLiveConfigured(),
        simulated: rzpOrder.simulated,
        // Only populated when Razorpay keys are unset (local test mode)
        testPaymentId: testPaymentId ?? undefined,
        testSignature: testSignature ?? undefined,
      },
    });
  } catch (err) {
    console.error("[POST /api/checkout]", err);
    return NextResponse.json({ error: "Checkout failed. Please try again." }, { status: 500 });
  }
}
