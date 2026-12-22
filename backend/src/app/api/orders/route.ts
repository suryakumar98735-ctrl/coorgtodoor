import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payments: {
        select: {
          id: true,
          provider: true,
          razorpayPaymentId: true,
          method: true,
          status: true,
          amount: true,
        },
      },
    },
  });

  return NextResponse.json({ orders });
}
