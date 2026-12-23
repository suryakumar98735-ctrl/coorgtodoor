import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

export type MediaFolderKey = "products" | "categories" | "banners" | "logos";

export interface MediaFolderConfig {
  folder: string;
  maxSizeBytes: number;
  maxSizeMB: number;
}

export const CLOUDINARY_ROOT_FOLDER = "coorg-to-door";

export const MEDIA_FOLDERS: Record<MediaFolderKey, MediaFolderConfig> = {
  products: {
    folder: "coorg-to-door/products",
    maxSizeBytes: 5 * 1024 * 1024,
    maxSizeMB: 5,
  },
  categories: {
    folder: "coorg-to-door/categories",
    maxSizeBytes: 5 * 1024 * 1024,
    maxSizeMB: 5,
  },
  banners: {
    folder: "coorg-to-door/banners",
    maxSizeBytes: 10 * 1024 * 1024,
    maxSizeMB: 10,
  },
  logos: {
    folder: "coorg-to-door/logos",
    maxSizeBytes: 5 * 1024 * 1024,
    maxSizeMB: 5,
  },
};

export function resolveMediaFolder(input: unknown): {
  key: MediaFolderKey;
  config: MediaFolderConfig;
} | null {
  const raw = typeof input === "string" ? input.trim().toLowerCase() : "products";
  const normalized = raw === "" ? "products" : raw;
  if (normalized in MEDIA_FOLDERS) {
    const key = normalized as MediaFolderKey;
    return { key, config: MEDIA_FOLDERS[key] };
  }
  return null;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
    secure: true,
  });
}

export function isManagedPublicId(publicId: unknown): publicId is string {
  if (typeof publicId !== "string") return false;
  const trimmed = publicId.trim();
  return (
    trimmed.length > 0 &&
    trimmed.startsWith(`${CLOUDINARY_ROOT_FOLDER}/`) &&
    !trimmed.includes("..") &&
    !trimmed.includes("\\")
  );
}

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  folder: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  folderKey: MediaFolderKey
): Promise<CloudinaryUploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new Error("Cloudinary environment variables are not configured.");
  }

  configureCloudinary();
  const { folder } = MEDIA_FOLDERS[folderKey];

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        use_filename: false,
        unique_filename: true,
        overwrite: false,
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, res) => {
        if (error || !res) {
          reject(error || new Error("Cloudinary upload returned an empty response."));
          return;
        }
        resolve(res);
      }
    );
    stream.end(buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    folder,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
}

export async function deleteFromCloudinary(publicId: string): Promise<{ deleted: boolean; result?: string }> {
  if (!isManagedPublicId(publicId)) {
    return { deleted: false, result: "ignored_unmanaged_public_id" };
  }
  if (!isCloudinaryConfigured()) {
    return { deleted: false, result: "cloudinary_not_configured" };
  }

  configureCloudinary();
  const res = await cloudinary.uploader.destroy(publicId.trim(), {
    resource_type: "image",
    invalidate: true,
  });

  const ok = res?.result === "ok" || res?.result === "not found";
  return { deleted: ok, result: res?.result };
}

export async function safeDeleteCloudinaryAsset(publicId?: string | null): Promise<void> {
  if (!publicId || !isManagedPublicId(publicId) || !isCloudinaryConfigured()) {
    return;
  }
  try {
    await deleteFromCloudinary(publicId);
  } catch (err) {
    console.warn("[Cloudinary cleanup failed]", publicId, err);
  }
}
