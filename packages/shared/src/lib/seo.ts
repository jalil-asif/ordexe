/** The brand in every store page title and in the home description, unless the plan removes it. */
const SEO_BRAND = "Ordexe";

/** The longest home title and meta description a store can set; search engines cut off about there. */
export const SEO_TITLE_MAX = 70;
export const SEO_DESCRIPTION_MAX = 160;

/**
 * The image a store's link shows when it has uploaded none and has no SEO
 * placeholder yet: the plain Ordexe image, a file in `public/images` of both the
 * storefront and the dashboard. The storefront proxy skips `/images`, so every
 * store host serves it.
 */
export const SHARE_PLACEHOLDER = "/images/share-placeholder.png";

/** The title of a store's inner page: "Page - Store | Ordexe", or "Page - Store" without the brand. */
export function pageTitle(page: string, storeName: string, brand: boolean): string {
  const title = `${page} - ${storeName}`;
  return brand ? `${title} | ${SEO_BRAND}` : title;
}

/** The home page's title: the store's own, else its name, then the brand. */
export function homeTitle(
  seoTitle: string | null | undefined,
  storeName: string,
  brand: boolean,
): string {
  const title = seoTitle || storeName;
  return brand ? `${title} | ${SEO_BRAND}` : title;
}

/** The home page's meta description with the brand; undefined when the store has none. */
export function homeDescription(
  description: string | null | undefined,
  brand: boolean,
): string | undefined {
  if (!description) return undefined;
  return brand ? `${description} | ${SEO_BRAND}` : description;
}
