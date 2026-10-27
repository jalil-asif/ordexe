export interface UploadUrlRequest {
  fileName: string;
  contentType: string;
  fileSize?: number;
  folder?: string;
}

export interface UploadUrlResponse {
  uploadUrl: string;
  publicUrl: string;
  key: string;
}
