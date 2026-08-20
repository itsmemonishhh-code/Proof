import "server-only";
import { createSupabaseAdminClient } from "@/lib/auth/supabase-admin";
import {
  MEDIA_BUCKET,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_VIDEO_SIZE_BYTES,
  type UploadKind,
} from "@/lib/storage/constants";

export { MEDIA_BUCKET, ALLOWED_IMAGE_TYPES, ALLOWED_VIDEO_TYPES, MAX_IMAGE_SIZE_BYTES, MAX_VIDEO_SIZE_BYTES };
export type { UploadKind };

export class FileValidationError extends Error {}

export function validateFile(kind: UploadKind, mimeType: string, sizeBytes: number) {
  const isVideo = kind === "video";
  const allowedTypes = isVideo ? ALLOWED_VIDEO_TYPES : ALLOWED_IMAGE_TYPES;
  const maxSize = isVideo ? MAX_VIDEO_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES;

  if (!allowedTypes.includes(mimeType)) {
    throw new FileValidationError(
      `Unsupported file type "${mimeType}". Allowed: ${allowedTypes.join(", ")}`
    );
  }
  if (sizeBytes <= 0 || sizeBytes > maxSize) {
    throw new FileValidationError(
      `File too large. Maximum size is ${Math.round(maxSize / (1024 * 1024))}MB.`
    );
  }
}

function extensionFor(mimeType: string): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mov",
  };
  return map[mimeType] ?? "bin";
}

/**
 * Creates a short-lived signed upload URL scoped to a specific storage path.
 * File type/size are validated here (server-side) before the token is ever
 * issued, so the client can't bypass validation by hitting Storage directly.
 */
export async function createSignedUploadUrl(params: {
  kind: UploadKind;
  contextId: string;
  mimeType: string;
  sizeBytes: number;
}) {
  validateFile(params.kind, params.mimeType, params.sizeBytes);

  const ext = extensionFor(params.mimeType);
  const random = crypto.randomUUID();
  const folder = params.kind === "logo" ? "logos" : "testimonials";
  const path = `${folder}/${params.contextId}/${random}.${ext}`;

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.storage.from(MEDIA_BUCKET).createSignedUploadUrl(path);
  if (error || !data) {
    throw new Error(`Could not create upload URL: ${error?.message ?? "unknown error"}`);
  }

  const { data: publicUrlData } = admin.storage.from(MEDIA_BUCKET).getPublicUrl(path);

  return {
    path,
    token: data.token,
    signedUrl: data.signedUrl,
    publicUrl: publicUrlData.publicUrl,
  };
}

export async function ensureMediaBucketExists() {
  const admin = createSupabaseAdminClient();
  const { data: buckets } = await admin.storage.listBuckets();
  if (buckets?.some((b) => b.name === MEDIA_BUCKET)) return;
  await admin.storage.createBucket(MEDIA_BUCKET, {
    public: true,
    fileSizeLimit: MAX_VIDEO_SIZE_BYTES,
  });
}
