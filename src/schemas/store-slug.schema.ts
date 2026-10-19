import * as z from "zod";

/**
 * Mirrors the API (`ordexe-api/src/common/validation/store-slug.schema.ts`
 * and `common/constants/reserved-slugs.ts`). A slug becomes the store's
 * subdomain, so it must be a valid DNS label.
 */
export const RESERVED_STORE_SLUGS: ReadonlySet<string> = new Set([
  "www", "api", "app", "shops", "media", "mail", "cdn", "static", "assets",
  "status", "dev", "staging", "beta", "ns1", "ns2", "smtp", "ftp",
  "admin", "dashboard", "login", "signin", "signup", "signout", "auth",
  "onboarding", "invitations", "billing", "pricing", "contact", "privacy",
  "terms", "security", "help", "support", "blog", "docs", "waitlist",
  "first", "second", "third", "s", "images", "videos", "domain-not-connected",
  "ordexe",
]);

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
