import type { Metadata } from "next";
import { getCachedPublicLandingData } from "@ordexe/shared/storefront-api/public";
import { pageTitle } from "@ordexe/shared/lib/seo";

/** What a page of a store with indexing off, or one that is closed, tells search engines. */
export const NOINDEX: Metadata["robots"] = { index: false, follow: false };

/**
 * The title ("Page - Store | Ordexe", without the brand on a plan that
 * removes the SEO branding) and robots of a page with nothing else of its own to say:
 * the bag, checkout, search and orders. `robots` is that page's own rule;
 * a store that turned indexing off, or is closed, overrides it. If the store
 * can't be read the page keeps its plain name.
 */
export async function storePageMetadata(
  storeSlug: string,
  page: string,
  robots?: Metadata["robots"],
): Promise<Metadata> {
  try {
    const { store } = await getCachedPublicLandingData(storeSlug);
    const closed = store.allowIndexing === false || store.meta?.disableStore;
    const rule = closed ? NOINDEX : robots;
    // No rule: leave the key out, so the layouts' robots still apply.
    return {
      title: { absolute: pageTitle(page, store.name, store.showSeoBranding !== false) },
      ...(rule && { robots: rule }),
    };
  } catch {
    return { title: page, ...(robots && { robots }) };
  }
}
