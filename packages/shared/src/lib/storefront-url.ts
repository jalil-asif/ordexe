import { STOREFRONT_URL } from "./constants";
import { HOST_MODE_ENABLED, ROOT_DOMAIN } from "./storefront-host";

interface StoreLike {
  slug: string;
  primaryDomain?: string | null;
  storefrontUrl?: string;
}

/**
 * Public storefront base URL for admin links and previews. Prefers the
 * API's canonical `storefrontUrl` (custom domain when active); otherwise
 * builds the subdomain URL, or the path URL when subdomains are off.
 */
export function getStorefrontBaseUrl(store: StoreLike): string {
  if (store.storefrontUrl) return store.storefrontUrl.replace(/\/$/, "");
  if (store.primaryDomain) return `https://${store.primaryDomain}`;

  const storefront = new URL(STOREFRONT_URL);
  if (HOST_MODE_ENABLED) {
    return `${storefront.protocol}//${store.slug}.${ROOT_DOMAIN}${storefront.port ? `:${storefront.port}` : ""}`;
  }
  return `${storefront.origin}/${store.slug}`;
}

/** Absolute URL of a storefront page, e.g. getStorefrontUrl(store, "/checkout"). */
export function getStorefrontUrl(store: StoreLike, path: string = "/"): string {
  const base = getStorefrontBaseUrl(store);
  if (path === "/" || path === "") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Address shown to merchants, e.g. "myshop.ordexe.app" or "www.myshop.com". */
export function getStorefrontDisplayAddress(store: StoreLike): string {
  return getStorefrontBaseUrl(store).replace(/^https?:\/\//, "");
}
