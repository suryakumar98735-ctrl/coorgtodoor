import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const pincode = searchParams.get("pincode")?.trim();

  if (!pincode) {
    const locations = await prisma.deliveryLocation.findMany({
      where: { isServiceable: true },
      orderBy: { city: "asc" },
    });
    return NextResponse.json({ locations });
  }

  if (!/^\d{6}$/.test(pincode)) {
    return NextResponse.json(
      { serviceable: false, error: "Please enter a valid 6-digit pincode." },
      { status: 400 }
    );
  }

  const exact = await prisma.deliveryLocation.findUnique({ where: { pincode } });
  if (exact) {
    return NextResponse.json({
      serviceable: exact.isServiceable,
      location: exact,
      message: exact.isServiceable
        ? `Delivering to ${exact.city}, ${exact.state} in ${exact.estimatedDays}`
        : "Currently not serviceable for this pincode.",
    });
  }

  // Fallback for valid Indian pincodes outside explicit table (pan-India courier)
  const prefix = pincode.slice(0, 2);
  const isKarnataka = prefix === "56" || prefix === "57" || prefix === "58" || prefix === "59";
  return NextResponse.json({
    serviceable: true,
    location: {
      city: isKarnataka ? "Karnataka" : "India",
      state: isKarnataka ? "Karnataka" : "",
      pincode,
      deliveryFee: isKarnataka ? 50 : 70,
      freeAboveAmount: 999,
      estimatedDays: isKarnataka ? "2-3 business days" : "4-6 business days",
      codAvailable: true,
      isServiceable: true,
    },
    message: isKarnataka
      ? "Express Karnataka delivery in 2-3 business days."
      : "Pan-India courier delivery in 4-6 business days.",
  });
}
