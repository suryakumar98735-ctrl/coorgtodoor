import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!domain) return "***";
  return `${name.slice(0, 2)}***@${domain}`;
}

function maskPhone(phone: string): string {
  if (phone.length < 4) return "****";
  return `${"*".repeat(Math.max(0, phone.length - 4))}${phone.slice(-4)}`;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const order = await prisma.order.findUnique({
    where: { orderNumber: orderNumber.toUpperCase() },
    include: {
      items: true,
      payments: {
        select: {
          provider: true,
          razorpayOrderId: true,
          razorpayPaymentId: true,
          method: true,
          status: true,
          amount: true,
          refundId: true,
          refundAmount: true,
        },
      },
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "Order not found. Please check the order ID." },
      { status: 404 }
    );
  }

  const user = await getCurrentUser();
  const isPrivileged = Boolean(
    user && (isAdminRole(user.role) || (order.userId && order.userId === user.id))
  );

  const parsedAddress = safeJsonParse<Record<string, string>>(order.shippingAddress, {});

  return NextResponse.json({
    order: {
      ...order,
      customerName: isPrivileged
        ? order.customerName
        : `${order.customerName.split(" ")[0]} ***`,
      customerEmail: isPrivileged ? order.customerEmail : maskEmail(order.customerEmail),
      customerPhone: isPrivileged ? order.customerPhone : maskPhone(order.customerPhone),
      shippingAddressParsed: isPrivileged
        ? parsedAddress
        : {
            city: order.deliveryCity,
            state: order.deliveryState,
            pincode: order.deliveryPincode,
          },
      trackingHistoryParsed: safeJsonParse(order.trackingHistory, []),
      isMasked: !isPrivileged,
    },
  });
}
