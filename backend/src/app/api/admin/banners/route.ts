import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidateStorefront } from "@/lib/revalidate";
import { safeDeleteCloudinaryAsset } from "@/lib/cloudinary";

function handleAuthError(e: unknown) {
  const msg = (e as Error).message;
  return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
}

export async function GET() {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }
  const banners = await prisma.banner.findMany({
    orderBy: [{ placement: "asc" }, { sortOrder: "asc" }],
  });
  return NextResponse.json({ banners });
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    if (title.length < 2) {
      return NextResponse.json({ error: "Banner title is required." }, { status: 400 });
    }
    const banner = await prisma.banner.create({
      data: {
        title,
        subtitle: body.subtitle?.trim() || null,
        eyebrow: body.eyebrow?.trim() || null,
        badgeText: body.badgeText?.trim() || null,
        ctaLabel: body.ctaLabel?.trim() || "SHOP NOW",
        ctaHref: body.ctaHref?.trim() || "/products",
        imageUrl: body.imageUrl?.trim() || null,
        imagePublicId: body.imagePublicId?.trim() || null,
        placement: body.placement || "HERO_CENTER",
        theme: body.theme || "DARK",
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 1,
        isActive: body.isActive !== false,
      },
    });
    revalidateStorefront();
    return NextResponse.json({ banner }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/banners]", err);
    return NextResponse.json({ error: "Failed to create banner." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "Banner ID required." }, { status: 400 });
    }
    const existing = await prisma.banner.findUnique({ where: { id: body.id } });
    if (!existing) {
      return NextResponse.json({ error: "Banner not found." }, { status: 404 });
    }
    const nextImageUrl =
      body.imageUrl !== undefined ? body.imageUrl?.trim() || null : existing.imageUrl;
    const nextImagePublicId =
      body.imagePublicId !== undefined
        ? body.imagePublicId?.trim() || null
        : nextImageUrl === existing.imageUrl
        ? existing.imagePublicId
        : null;

    const banner = await prisma.banner.update({
      where: { id: body.id },
      data: {
        title: body.title !== undefined ? String(body.title).trim() : existing.title,
        subtitle: body.subtitle !== undefined ? body.subtitle?.trim() || null : existing.subtitle,
        eyebrow: body.eyebrow !== undefined ? body.eyebrow?.trim() || null : existing.eyebrow,
        badgeText: body.badgeText !== undefined ? body.badgeText?.trim() || null : existing.badgeText,
        ctaLabel: body.ctaLabel !== undefined ? body.ctaLabel?.trim() || "SHOP NOW" : existing.ctaLabel,
        ctaHref: body.ctaHref !== undefined ? body.ctaHref?.trim() || "/products" : existing.ctaHref,
        imageUrl: nextImageUrl,
        imagePublicId: nextImagePublicId,
        placement: body.placement ?? existing.placement,
        theme: body.theme ?? existing.theme,
        sortOrder:
          body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))
            ? Number(body.sortOrder)
            : existing.sortOrder,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
      },
    });
    if (existing.imagePublicId && existing.imagePublicId !== nextImagePublicId) {
      await safeDeleteCloudinaryAsset(existing.imagePublicId);
    }
    revalidateStorefront();
    return NextResponse.json({ banner });
  } catch (err) {
    console.error("[PATCH /api/admin/banners]", err);
    return NextResponse.json({ error: "Failed to update banner." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
  const existing = await prisma.banner.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Banner not found" }, { status: 404 });
  await prisma.banner.delete({ where: { id } });
  await safeDeleteCloudinaryAsset(existing.imagePublicId);
  revalidateStorefront();
  return NextResponse.json({ success: true });
}
