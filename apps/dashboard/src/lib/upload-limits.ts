const kb = (count: number) => count * 1024;
const mb = (count: number) => kb(count) * 1024;

/**
 * The largest file each upload folder takes. The API checks the same table
 * (MAX_UPLOAD_BYTES in ordexe-api, media module) and is the one that decides;
 * this copy only saves a trip and words the hint. Keep the two equal.
 */
export const MAX_UPLOAD_BYTES = {
  products: mb(5),
  categories: mb(1),
  logo: kb(500),
  appearance: mb(1),
  favicon: kb(100),
  "seo-image": kb(500),
} as const;

export type UploadFolder = keyof typeof MAX_UPLOAD_BYTES;

/** "1MB", "500KB": for hints and messages. */
export function uploadLimitLabel(folder: UploadFolder): string {
  const bytes = MAX_UPLOAD_BYTES[folder];
  return bytes >= mb(1) ? `${bytes / mb(1)}MB` : `${bytes / kb(1)}KB`;
}
