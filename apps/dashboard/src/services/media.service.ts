import { api } from "@ordexe/shared/lib/https";
import { MAX_UPLOAD_BYTES, uploadLimitLabel, type UploadFolder } from "@/lib/upload-limits";
import type { UploadUrlRequest, UploadUrlResponse } from "@/types/media";

/**
 * Requests a presigned upload URL from the NestJS API.
 */
export const getUploadUrl = (storePublicId: string, payload: UploadUrlRequest) => {
  return api.post<UploadUrlResponse>(
    `/stores/${storePublicId}/media/upload-url`,
    payload,
  );
};

/**
 * Uploads a file directly to Cloudflare R2 using the presigned URL.
 * This bypasses the NestJS server — the file goes straight to R2.
 */
export const uploadFileToR2 = async (
  uploadUrl: string,
  file: File,
  contentType: string,
): Promise<void> => {
  // Must match the type the URL was signed for, or R2 rejects the upload.
  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: file,
  });

  if (!res.ok) {
    throw new Error(`Upload failed with status ${res.status}`);
  }
};

/**
 * Full upload flow: get presigned URL → upload to R2 → return public URL.
 */
export const uploadImage = async (
  storePublicId: string,
  file: File,
  folder: UploadFolder = "products",
): Promise<string> => {
  if (file.size > MAX_UPLOAD_BYTES[folder]) {
    throw new Error(`Upload an image under ${uploadLimitLabel(folder)}`);
  }
  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "image.jpg";
  const safeContentType = (file.type || "image/jpeg").toLowerCase();

  // 1. Get presigned URL from our API
  const { uploadUrl, publicUrl } = await getUploadUrl(storePublicId, {
    fileName: safeFileName,
    contentType: safeContentType,
    fileSize: file.size,
    folder,
  });

  // 2. Upload directly to R2
  await uploadFileToR2(uploadUrl, file, safeContentType);

  // 3. Return the final public CDN URL
  return publicUrl;
};
