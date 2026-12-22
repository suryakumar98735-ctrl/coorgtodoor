import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      service: "coorg-to-door-backend",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[GET /api/health]", err);
    return NextResponse.json(
      { status: "error", service: "coorg-to-door-backend", database: "disconnected" },
      { status: 500 }
    );
  }
}
