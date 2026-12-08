import type { MetadataRoute } from "next";
import { getRequestHost } from "@/lib/request-host.server";
import { resolveHostCached } from "@/lib/resolve-host-cache";
import { ApiError } from "@ordexe/shared/lib/https";
import { getPublicSitemap } from "@ordexe/shared/storefront-api/public";

/**
 * Per-host sitemap: on a store's canonical host, its home page, categories
 * and products (nothing when the store turned indexing off); nothing
 * anywhere else.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { host, kind, origin } = await getRequestHost();

  if (kind.kind !== "subdomain" && kind.kind !== "custom") return [];

  // Same rule as src/proxy.ts: a subdomain is its own store even when the
  // lookup fails; a custom domain needs a successful lookup.
  const resolved = await resolveHostCached(host);
  const found = resolved && resolved !== "error" ? resolved : null;
  const slug = found?.slug ?? (kind.kind === "subdomain" ? kind.slug : null);
  // Only the canonical host lists pages, so search engines see one set.
  if (!slug || (found && found.canonicalHost !== host)) return [];
  return storeEntries(slug, origin);
}

async function storeEntries(
  slug: string,
  origin: string,
): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: `${origin}/`, changeFrequency: "daily", priority: 1 },
  ];
  try {
    // One read, cached by the API: up to 50,000 pages, newest first.
    const pages = await getPublicSitemap(slug);
    // A store that keeps itself out of search engines lists nothing: its pages say noindex.
    if (!pages) return [];
    const { categories, products } = pages;
    for (const [categorySlug, updatedAt] of categories) {
      entries.push({
        url: `${origin}/categories/${categorySlug}`,
        lastModified: new Date(updatedAt * 1000),
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
    for (const [productSlug, updatedAt] of products) {
      entries.push({
        url: `${origin}/products/${productSlug}`,
        lastModified: new Date(updatedAt * 1000),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch (error) {
    // A closed or unknown store lists its home page only. Any other failure
    // is an error, not a thin 200: the header would let a CDN keep that for an hour.
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
  return entries;
}
