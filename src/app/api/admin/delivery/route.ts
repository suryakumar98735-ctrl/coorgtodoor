import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidateStorefront } from "@/lib/revalidate";

export async function GET() {
  try {
    await requireAdmin();
  } catch (e) {
    const msg = (e as Error).message;
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
  const locations = await prisma.deliveryLocation.findMany({ orderBy: { city: "asc" } });
  return NextResponse.json({ locations });
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    const msg = (e as Error).message;
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
  const body = await req.json();
  const pincode = String(body.pincode || "").trim();
  if (!/^\d{6}$/.test(pincode)) {
    return NextResponse.json({ error: "Enter a valid 6-digit pincode." }, { status: 400 });
  }

  const location = await prisma.deliveryLocation.upsert({
    where: { pincode },
    update: {
      city: String(body.city || "").trim(),
      state: String(body.state || "").trim(),
      deliveryFee: Number(body.deliveryFee ?? 50),
      freeAboveAmount: Number(body.freeAboveAmount ?? 999),
      estimatedDays: String(body.estimatedDays || "2-4 business days"),
      codAvailable: body.codAvailable !== false,
      isServiceable: body.isServiceable !== false,
    },
    create: {
      city: String(body.city || "").trim(),
      state: String(body.state || "").trim(),
      pincode,
      deliveryFee: Number(body.deliveryFee ?? 50),
      freeAboveAmount: Number(body.freeAboveAmount ?? 999),
      estimatedDays: String(body.estimatedDays || "2-4 business days"),
      codAvailable: body.codAvailable !== false,
      isServiceable: body.isServiceable !== false,
    },
  });
  revalidateStorefront();
  return NextResponse.json({ location }, { status: 201 });
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    const msg = (e as Error).message;
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
  await prisma.deliveryLocation.delete({ where: { id } });
  revalidateStorefront();
  return NextResponse.json({ success: true });
}
