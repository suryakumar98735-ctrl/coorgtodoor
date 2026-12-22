import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [settingsRows, categories] = await Promise.all([
      prisma.siteSetting.findMany(),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true, description: true, imageUrl: true, updatedAt: true },
      }),
    ]);

    const settings: Record<string, string> = {};
    for (const r of settingsRows) settings[r.key] = r.value;

    return NextResponse.json({ settings, categories });
  } catch (err) {
    console.error("[GET /api/storefront/config]", err);
    return NextResponse.json({ settings: {}, categories: [] }, { status: 500 });
  }
}
