import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { revalidateStorefront } from "@/lib/revalidate";
import { isValidObjectId } from "@/lib/object-id";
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
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ categories });
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }
  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (name.length < 2) {
      return NextResponse.json({ error: "Category name must be at least 2 characters." }, { status: 400 });
    }

    const slug = slugify(body.slug || name);
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: `A category with slug "${slug}" already exists.` },
        { status: 409 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description: body.description?.trim() || null,
        imageUrl: body.imageUrl?.trim() || null,
        imagePublicId: body.imagePublicId?.trim() || null,
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 99,
        isActive: body.isActive !== false,
      },
      include: { _count: { select: { products: true } } },
    });

    revalidateStorefront({ categorySlug: category.slug });
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/categories]", err);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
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
    if (!body.id || !isValidObjectId(body.id)) {
      return NextResponse.json({ error: "Valid category ID required." }, { status: 400 });
    }

    const existing = await prisma.category.findUnique({ where: { id: body.id } });
    if (!existing) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    const nextName =
      typeof body.name === "string" && body.name.trim().length >= 2
        ? body.name.trim()
        : existing.name;

    let nextSlug = existing.slug;
    if (typeof body.slug === "string" && body.slug.trim()) {
      nextSlug = slugify(body.slug);
    } else if (body.updateSlugFromName && nextName !== existing.name) {
      nextSlug = slugify(nextName);
    }

    if (nextSlug !== existing.slug) {
      const collision = await prisma.category.findUnique({ where: { slug: nextSlug } });
      if (collision && collision.id !== existing.id) {
        return NextResponse.json(
          { error: `Slug "${nextSlug}" is already used by another category.` },
          { status: 409 }
        );
      }
    }

    const nextImageUrl =
      body.imageUrl !== undefined ? body.imageUrl?.trim() || null : existing.imageUrl;
    const nextImagePublicId =
      body.imagePublicId !== undefined
        ? body.imagePublicId?.trim() || null
        : nextImageUrl === existing.imageUrl
        ? existing.imagePublicId
        : null;

    const category = await prisma.category.update({
      where: { id: body.id },
      data: {
        name: nextName,
        slug: nextSlug,
        description: body.description !== undefined ? body.description?.trim() || null : existing.description,
        imageUrl: nextImageUrl,
        imagePublicId: nextImagePublicId,
        sortOrder:
          body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))
            ? Number(body.sortOrder)
            : existing.sortOrder,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
      },
      include: { _count: { select: { products: true } } },
    });

    if (existing.imagePublicId && existing.imagePublicId !== nextImagePublicId) {
      await safeDeleteCloudinaryAsset(existing.imagePublicId);
    }

    revalidateStorefront({ categorySlug: existing.slug });
    if (nextSlug !== existing.slug) {
      revalidateStorefront({ categorySlug: nextSlug });
    }
    return NextResponse.json({ category });
  } catch (err) {
    console.error("[PATCH /api/admin/categories]", err);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    return handleAuthError(e);
  }
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const reassignToId = searchParams.get("reassignToId");

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({ error: "Valid category ID required." }, { status: 400 });
    }

    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    const linkedCount = await prisma.product.count({ where: { categoryId: id } });

    if (linkedCount > 0) {
      if (!reassignToId) {
        return NextResponse.json(
          {
            error: `This category has ${linkedCount} linked product(s). Please select another category to reassign them before deleting.`,
            requiresReassignment: true,
            linkedCount,
          },
          { status: 409 }
        );
      }

      if (reassignToId === id) {
        return NextResponse.json(
          { error: "Cannot reassign products to the same category being deleted." },
          { status: 400 }
        );
      }

      if (!isValidObjectId(reassignToId)) {
        return NextResponse.json(
          { error: "Target reassignment category not found." },
          { status: 404 }
        );
      }

      const target = await prisma.category.findUnique({ where: { id: reassignToId } });
      if (!target) {
        return NextResponse.json(
          { error: "Target reassignment category not found." },
          { status: 404 }
        );
      }

      // Atomic transaction: reassign all products first, then delete the old category
      await prisma.$transaction([
        prisma.product.updateMany({
          where: { categoryId: id },
          data: { categoryId: reassignToId },
        }),
        prisma.category.delete({ where: { id } }),
      ]);
      await safeDeleteCloudinaryAsset(category.imagePublicId);

      revalidateStorefront({ categorySlug: category.slug });
      revalidateStorefront({ categorySlug: target.slug });
      return NextResponse.json({
        success: true,
        reassignedCount: linkedCount,
        reassignedTo: target.name,
      });
    }

    await prisma.category.delete({ where: { id } });
    await safeDeleteCloudinaryAsset(category.imagePublicId);
    revalidateStorefront({ categorySlug: category.slug });
    return NextResponse.json({ success: true, reassignedCount: 0 });
  } catch (err) {
    console.error("[DELETE /api/admin/categories]", err);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
