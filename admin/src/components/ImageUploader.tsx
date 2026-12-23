"use client";

import React, { useRef, useState } from "react";
import { Upload, RefreshCw, Trash2, ImageIcon } from "lucide-react";

export type MediaFolderKey = "products" | "categories" | "banners" | "logos";

export interface UploadedImage {
  url: string;
  publicId?: string | null;
}

const FOLDER_MAX_MB: Record<MediaFolderKey, number> = {
  products: 5,
  categories: 5,
  logos: 5,
  banners: 10,
};

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

interface ImageUploaderProps {
  folder: MediaFolderKey;
  label?: string;
  value?: UploadedImage | null;
  onChange: (next: UploadedImage | null) => void;
  onNotify?: (message: string, type?: "success" | "error") => void;
  allowUrlInput?: boolean;
  compact?: boolean;
  deleteOnRemove?: boolean;
}

export function ImageUploader({
  folder,
  label,
  value,
  onChange,
  onNotify,
  allowUrlInput = true,
  compact = false,
  deleteOnRemove = true,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");

  const maxMB = FOLDER_MAX_MB[folder];
  const maxBytes = maxMB * 1024 * 1024;
  const folderLabel = folder.charAt(0).toUpperCase() + folder.slice(1);

  const notify = (msg: string, type: "success" | "error" = "success") => {
    if (onNotify) onNotify(msg, type);
  };

  const uploadFile = (file: File) => {
    setError("");
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      const msg = "Only JPG, PNG, WebP, or GIF images are allowed.";
      setError(msg);
      notify(msg, "error");
      return;
    }
    if (file.size === 0) {
      const msg = "Selected file is empty.";
      setError(msg);
      notify(msg, "error");
      return;
    }
    if (file.size > maxBytes) {
      const msg = `${folderLabel} image must be under ${maxMB}MB.`;
      setError(msg);
      notify(msg, "error");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    if (value?.publicId) {
      fd.append("replacePublicId", value.publicId);
    }

    setUploading(true);
    setProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploading(false);
      setProgress(0);
      try {
        const data = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300 && data.url) {
          onChange({ url: data.url, publicId: data.publicId ?? null });
          notify(
            data.storage === "cloudinary"
              ? "Image uploaded to Cloudinary"
              : "Image uploaded (local dev storage)"
          );
        } else {
          const msg = data.error || "Upload failed.";
          setError(msg);
          notify(msg, "error");
        }
      } catch {
        const msg = "Unexpected response from upload server.";
        setError(msg);
        notify(msg, "error");
      }
      if (inputRef.current) inputRef.current.value = "";
    };

    xhr.onerror = () => {
      setUploading(false);
      setProgress(0);
      const msg = "Network error while uploading image.";
      setError(msg);
      notify(msg, "error");
      if (inputRef.current) inputRef.current.value = "";
    };

    xhr.send(fd);
  };

  const handleRemove = async () => {
    if (!value) return;
    setError("");
    if (deleteOnRemove && value.publicId) {
      setRemoving(true);
      try {
        const res = await fetch("/api/admin/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId: value.publicId }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          notify(data.error || "Could not remove image from cloud storage", "error");
          return;
        }
        notify("Image deleted from Cloudinary");
      } catch {
        notify("Network error while deleting image", "error");
        return;
      } finally {
        setRemoving(false);
      }
    }
    onChange(null);
  };

  return (
    <div className={`space-y-2 ${compact ? "" : "rounded-xl border border-brand-line bg-white p-3"}`}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-brand-ink">{label}</span>
          <span className="text-[10px] font-medium text-brand-muted">
            JPG/PNG/WebP/GIF • Max {maxMB}MB
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-16 h-16 rounded-xl border border-brand-line bg-brand-cream overflow-hidden flex items-center justify-center shrink-0">
          {value?.url ? (
            <img src={value.url} alt="" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-5 h-5 text-brand-muted" />
          )}
        </div>

        <div className="flex-1 min-w-[180px] space-y-2">
          {allowUrlInput && (
            <input
              type="text"
              placeholder="Paste image URL or upload"
              value={value?.url || ""}
              onChange={(e) => {
                const nextUrl = e.target.value;
                onChange(
                  nextUrl
                    ? { url: nextUrl, publicId: nextUrl === value?.url ? value?.publicId : null }
                    : null
                );
              }}
              className="w-full h-9 px-3 rounded-lg border border-brand-line bg-white text-xs focus:outline-none focus:border-brand-gold"
            />
          )}

          <div className="flex flex-wrap items-center gap-2">
            <label className={`cursor-pointer inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-brand-line bg-brand-warm hover:bg-brand-cream text-[11px] font-semibold text-brand-ink transition ${uploading || removing ? "opacity-60 pointer-events-none" : ""}`}>
              {value?.url ? <RefreshCw className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />}
              {uploading ? `Uploading ${progress}%` : value?.url ? "Replace" : "Upload"}
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadFile(file);
                }}
              />
            </label>

            {value?.url && (
              <button
                type="button"
                disabled={uploading || removing}
                onClick={handleRemove}
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-[11px] font-semibold text-red-700 disabled:opacity-50 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {removing ? "Removing..." : "Remove"}
              </button>
            )}

            {value?.publicId && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Cloudinary
              </span>
            )}
          </div>
        </div>
      </div>

      {uploading && (
        <div className="w-full h-1.5 rounded-full bg-brand-sand overflow-hidden">
          <div
            className="h-full bg-brand-gold transition-all duration-150"
            style={{ width: `${Math.max(5, progress)}%` }}
          />
        </div>
      )}

      {error && <p className="text-[11px] font-medium text-red-600">{error}</p>}
    </div>
  );
}
