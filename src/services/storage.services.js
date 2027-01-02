import path from "node:path";
import { env } from "../config/env.js";
import { getSupabaseAdmin } from "../config/supabase.js";
import { AppError } from "../utils/errors.js";

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function sanitizeSegment(value, fallback = "file") {
  const cleaned = String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || fallback;
}

export function getPublicUrl(filePath) {
  const supabase = getSupabaseAdmin();
  const { data } = supabase.storage
    .from(env.SUPABASE_STORAGE_BUCKET)
    .getPublicUrl(filePath);
  return data.publicUrl;
}

export async function ensureBucketExists() {
  const supabase = getSupabaseAdmin();
  const bucketName = env.SUPABASE_STORAGE_BUCKET;

  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) {
    throw new AppError(502, "STORAGE_ERROR", `Gagal memeriksa bucket Supabase: ${listError.message}`);
  }

  const existing = (buckets || []).find((b) => b.name === bucketName || b.id === bucketName);
  if (existing) {
    return { name: bucketName, created: false, public: existing.public };
  }

  const { error: createError } = await supabase.storage.createBucket(bucketName, {
    public: true,
    fileSizeLimit: MAX_FILE_SIZE_BYTES,
    allowedMimeTypes: ALLOWED_MIME_TYPES,
  });

  if (createError) {
    throw new AppError(502, "STORAGE_ERROR", `Gagal membuat bucket '${bucketName}': ${createError.message}`);
  }

  return { name: bucketName, created: true, public: true };
}

export async function uploadImage({ buffer, fileName, contentType, folder = "uploads", keepExactName = false }) {
  if (!ALLOWED_MIME_TYPES.includes(contentType)) {
    throw new AppError(
      400,
      "INVALID_FILE_TYPE",
      "Format file harus berupa gambar (JPEG, PNG, WebP, atau SVG)."
    );
  }
  if (buffer.byteLength > MAX_FILE_SIZE_BYTES) {
    throw new AppError(400, "FILE_TOO_LARGE", "Ukuran file maksimal 5 MB.");
  }

  const supabase = getSupabaseAdmin();
  const safeFolder = sanitizeSegment(folder, "uploads");
  const ext = path.extname(fileName).toLowerCase() || ".jpg";
  const base = sanitizeSegment(path.basename(fileName, ext), "image");
  const finalName = keepExactName ? `${base}${ext}` : `${Date.now()}-${base}${ext}`;
  const storagePath = `${safeFolder}/${finalName}`;

  const { error } = await supabase.storage
    .from(env.SUPABASE_STORAGE_BUCKET)
    .upload(storagePath, buffer, {
      contentType,
      upsert: true,
      cacheControl: "31536000",
    });

  if (error) {
    throw new AppError(502, "STORAGE_UPLOAD_FAILED", `Gagal mengunggah gambar: ${error.message}`);
  }

  return {
    path: storagePath,
    publicUrl: getPublicUrl(storagePath),
  };
}

export async function deleteImage(filePath) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from(env.SUPABASE_STORAGE_BUCKET)
    .remove([filePath]);

  if (error) {
    throw new AppError(502, "STORAGE_DELETE_FAILED", `Gagal menghapus gambar: ${error.message}`);
  }
}

export const storageConstants = {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
};
