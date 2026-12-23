import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidateStorefront } from "@/lib/revalidate";
import { safeDeleteCloudinaryAsset } from "@/lib/cloudinary";

export async function GET() {
  try {
    await requireAdmin();
  } catch (e) {
    const msg = (e as Error).message;
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
  const settings = await prisma.siteSetting.findMany({ orderBy: [{ group: "asc" }, { key: "asc" }] });
  revalidateStorefront();
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    const msg = (e as Error).message;
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
  const body = await req.json();
  const updates = body.settings as Array<{ key: string; value: string }>;
  if (!Array.isArray(updates)) {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  const prevLogoPublicId = await prisma.siteSetting.findUnique({
    where: { key: "logo_public_id" },
  });

  for (const item of updates) {
    if (!item.key) continue;
    await prisma.siteSetting.upsert({
      where: { key: item.key },
      update: { value: String(item.value ?? "") },
      create: { key: item.key, value: String(item.value ?? ""), group: "general" },
    });
  }

  const nextLogoUpdate = updates.find((u) => u.key === "logo_public_id");
  if (
    prevLogoPublicId?.value &&
    nextLogoUpdate &&
    prevLogoPublicId.value !== String(nextLogoUpdate.value ?? "")
  ) {
    await safeDeleteCloudinaryAsset(prevLogoPublicId.value);
  }

  const settings = await prisma.siteSetting.findMany({ orderBy: [{ group: "asc" }, { key: "asc" }] });
  revalidateStorefront();
  return NextResponse.json({ settings });
}
