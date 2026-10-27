import * as z from "zod";
import { RESERVED_STORE_SLUGS } from "../lib/reserved-slugs";

export { RESERVED_STORE_SLUGS };

/**
 * Mirrors the API (`ordexe-api/src/common/validation/store-slug.schema.ts`
 * and `common/constants/reserved-slugs.ts`). A slug becomes the store's
 * subdomain, so it must be a valid DNS label.
 */

export const storeSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Store link must be at least 3 characters")
  .max(63, "Store link cannot exceed 63 characters")
  .regex(
    /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$/,
    "Use lowercase letters, numbers and hyphens, starting and ending with a letter or number",
  )
  .refine((slug) => !RESERVED_STORE_SLUGS.has(slug), {
    message: "This store link is reserved. Please choose another.",
  });
