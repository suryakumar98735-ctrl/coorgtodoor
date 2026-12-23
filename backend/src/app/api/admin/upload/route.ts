import crypto from "crypto";
import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { requireAdmin } from "@/lib/auth";
import {
  deleteFromCloudinary,
  isCloudinaryConfigured,
  isManagedPublicId,
  resolveMediaFolder,
  safeDeleteCloudinaryAsset,
  uploadBufferToCloudinary,
} from "@/lib/cloudinary";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function hasValidMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === "image/png") return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (mime === "image/gif") return buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46;
  if (mime === "image/webp")
    return buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    const msg = (e as Error).message;
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const resolvedFolder = resolveMediaFolder(formData.get("folder"));
    if (!resolvedFolder) {
      return NextResponse.json(
        { error: "Invalid upload folder. Allowed: products, categories, banners, logos." },
        { status: 400 }
      );
    }

    const safeExt = ALLOWED_TYPES[file.type];
    if (!safeExt) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP or GIF images are allowed." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
    }

    if (file.size > resolvedFolder.config.maxSizeBytes) {
      return NextResponse.json(
        {
          error: `${resolvedFolder.key.charAt(0).toUpperCase() + resolvedFolder.key.slice(1)} image must be under ${resolvedFolder.config.maxSizeMB}MB.`,
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!hasValidMagicBytes(buffer, file.type)) {
      return NextResponse.json({ error: "Invalid image file content." }, { status: 400 });
    }

    const replacePublicIdRaw = formData.get("replacePublicId");
    const replacePublicId =
      typeof replacePublicIdRaw === "string" ? replacePublicIdRaw.trim() : "";

    if (isCloudinaryConfigured()) {
      const uploaded = await uploadBufferToCloudinary(buffer, resolvedFolder.key);

      if (replacePublicId && replacePublicId !== uploaded.publicId) {
        await safeDeleteCloudinaryAsset(replacePublicId);
      }

      return NextResponse.json(
        {
          url: uploaded.url,
          publicId: uploaded.publicId,
          folder: uploaded.folder,
          width: uploaded.width,
          height: uploaded.height,
          format: uploaded.format,
          bytes: uploaded.bytes,
          storage: "cloudinary",
        },
        { status: 201 }
      );
    }

    if (process.env.VERCEL === "1") {
      return NextResponse.json(
        {
          error:
            "Persistent cloud image storage is required on Vercel. Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
        },
        { status: 500 }
      );
    }

    // Local development fallback (folder-organized inside /public/uploads/<folder>)
    const filename = `ctd-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${safeExt}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", resolvedFolder.key);
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json(
      {
        url: `/uploads/${resolvedFolder.key}/${filename}`,
        publicId: null,
        folder: resolvedFolder.config.folder,
        storage: "local",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/admin/upload]", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
  } catch (e) {
    const msg = (e as Error).message;
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }

  try {
    let publicId = "";
    try {
      const body = await req.json();
      publicId = typeof body?.publicId === "string" ? body.publicId.trim() : "";
    } catch {
      const { searchParams } = new URL(req.url);
      publicId = searchParams.get("publicId")?.trim() || "";
    }

    if (!publicId) {
      return NextResponse.json({ error: "publicId is required." }, { status: 400 });
    }
    if (!isManagedPublicId(publicId)) {
      return NextResponse.json(
        { error: "Only managed coorg-to-door/ Cloudinary assets can be deleted." },
        { status: 400 }
      );
    }

    const res = await deleteFromCloudinary(publicId);
    return NextResponse.json({ success: res.deleted, result: res.result });
  } catch (err) {
    console.error("[DELETE /api/admin/upload]", err);
    return NextResponse.json({ error: "Failed to delete image." }, { status: 500 });
  }
}
