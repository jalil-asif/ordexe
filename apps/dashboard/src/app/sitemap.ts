import type { MetadataRoute } from "next";
import { getRequestHost } from "@/lib/request-host.server";
import { resolveHostCached } from "@/lib/resolve-host-cache";
import { getPublicLandingData, getPublicProducts } from "@ordexe/shared/storefront-api/public";

const MARKETING_PAGES = ["/", "/pricing", "/contact", "/privacy", "/terms", "/security"];
const PAGE_SIZE = 50;
const MAX_PAGES = 40; // 2,000 products

/**
 * Per-host sitemap: the marketing pages on the app host; on a store's
 * canonical host, its home page, categories and products.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { host, kind, origin } = await getRequestHost();

  if (kind.kind === "app") {
    return MARKETING_PAGES.map((path) => ({ url: `${origin}${path}` }));
  }
  if (kind.kind === "reserved") return [];

  // Same rule as src/proxy.ts: a subdomain is its own store even when the
  // lookup fails; a custom domain needs a successful lookup.
  const resolved = await resolveHostCached(host);
  const found = resolved && resolved !== "error" ? resolved : null;
  const slug = found?.slug ?? (kind.kind === "subdomain" ? kind.slug : null);
  // Only the canonical host lists pages; others redirect to it.
  if (!slug || (found && found.canonicalHost !== host)) return [];
  return storeEntries(slug, origin);
}

async function storeEntries(
  slug: string,
  origin: string,
): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [{ url: `${origin}/` }];
  try {
    const landing = await getPublicLandingData(slug);
    for (const category of landing.categories ?? []) {
      entries.push({ url: `${origin}/categories/${category.slug}` });
    }
    for (let page = 1; page <= MAX_PAGES; page++) {
      const { data, total } = await getPublicProducts(slug, {
        page,
        limit: PAGE_SIZE,
      });
      for (const product of data) {
        entries.push({ url: `${origin}/products/${product.slug ?? product.id}` });
      }
      if (page * PAGE_SIZE >= total || data.length === 0) break;
    }
  } catch {
    // A partial sitemap is better than none; crawlers retry later.
  }
  return entries;
}
