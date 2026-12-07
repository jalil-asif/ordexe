import type { UploadFolder } from "@/lib/upload-limits";

export interface UploadUrlRequest {
  fileName: string;
  contentType: string;
  fileSize?: number;
  folder: UploadFolder;
}

export interface UploadUrlResponse {
  uploadUrl: string;
  publicUrl: string;
  key: string;
}
