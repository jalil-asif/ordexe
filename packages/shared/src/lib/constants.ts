/**
 * A setting the build must have. Next inlines NEXT_PUBLIC_* at build time,
 * so a missing one fails the build instead of shipping a localhost guess.
 */
function required(value: string | undefined, name: string): string {
  if (!value) throw new Error(`${name} must be set`);
  return value;
}

export const APP_URL = required(process.env.NEXT_PUBLIC_APP_URL, "NEXT_PUBLIC_APP_URL");

/**
 * The storefront app's origin at its root: https://ordexe.app in
 * production (stores are subdomains of it), http://localhost:3001 in
 * development. Store URLs take their scheme and port from it.
 */
export const STOREFRONT_URL = required(
  process.env.NEXT_PUBLIC_STOREFRONT_URL,
  "NEXT_PUBLIC_STOREFRONT_URL",
);

export const DEFAULT_BRAND_COLOR = "#0066FF";
export const SUCCESS_COLOR = "#10B981";

export const BRAND_COLORS = [
  { name: "Royal Blue", value: "#0066FF" },
  { name: "Indigo Violet", value: "#6366F1" },
  { name: "Emerald", value: "#10B981" },
  { name: "Sleek Cyan", value: "#06B6D4" },
  { name: "Rose Red", value: "#F43F5E" },
  { name: "Sleek Zinc", value: "#3F3F46" },
];
