import { STOREFRONT_URL } from "./constants";
import { safeHref } from "./safe-url";

/**
 * How the current storefront request is addressed:
 * - "host": served at the root of its own host (subdomain or custom domain)
 * - "path": served under `/<slug>` on one host (local development)
 */
export type StorefrontMode = "host" | "path";

export interface StorefrontBase {
  mode: StorefrontMode;
  slug: string;
  /** Request host (store hosts only). */
  host: string | null;
  /** Canonical host for links and SEO (store hosts only). */
  canonicalHost: string | null;
}

/**
 * In-store link: `/cart` stays `/cart` on a store host and becomes
 * `/myshop/cart` on the app host; `/` becomes `/` or `/myshop`.
 */
export function storefrontPath(
  base: Pick<StorefrontBase, "mode" | "slug">,
  path: string = "/",
): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (base.mode === "host") return normalized;
  return normalized === "/" ? `/${base.slug}` : `/${base.slug}${normalized}`;
}

/** Absolute origin of the storefront, e.g. "https://www.myshop.com". */
export function storefrontOrigin(base: StorefrontBase): string {
  const storefront = new URL(STOREFRONT_URL);
  if (base.mode === "host" && (base.canonicalHost ?? base.host)) {
    const port = storefront.port ? `:${storefront.port}` : "";
    return `${storefront.protocol}//${base.canonicalHost ?? base.host}${port}`;
  }
  return storefront.origin;
}

/** Absolute URL of a storefront page, e.g. "https://www.myshop.com/products/shirt". */
export function storefrontUrl(base: StorefrontBase, path: string = "/"): string {
  return storefrontOrigin(base) + storefrontPath(base, path);
}

/**
 * Turns a merchant-entered menu link into an href. External URLs, anchors,
 * mailto: and tel: pass through; in-store paths (with or without a
 * `/<slug>` prefix) are rebuilt for the current host.
 */
export function resolveStoreLink(
  base: Pick<StorefrontBase, "mode" | "slug">,
  link: string | null | undefined,
): string {
  const value = (link ?? "").trim();
  if (!value) return "#";
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) return safeHref(value);

  const path = value.startsWith("/") ? value : `/${value}`;
  const prefix = `/${base.slug}`;
  const inStore =
    path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`)
      ? path.slice(prefix.length) || "/"
      : path;
  return storefrontPath(base, inStore);
}
