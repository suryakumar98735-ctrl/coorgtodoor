import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isMongoDatabase } from "@/lib/object-id";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (isMongoDatabase()) {
      await (prisma as unknown as { $runCommandRaw: (cmd: { ping: number }) => Promise<unknown> }).$runCommandRaw({
        ping: 1,
      });
    } else {
      await (prisma as unknown as { $queryRaw: (strings: TemplateStringsArray) => Promise<unknown> }).$queryRaw`SELECT 1`;
    }
    return NextResponse.json({
      status: "ok",
      service: "coorg-to-door-backend",
      database: "connected",
      provider: isMongoDatabase() ? "mongodb" : "sql",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[GET /api/health]", err);
    return NextResponse.json(
      {
        status: "error",
        service: "coorg-to-door-backend",
        database: "disconnected",
        provider: isMongoDatabase() ? "mongodb" : "sql",
      },
      { status: 500 }
    );
  }
}
