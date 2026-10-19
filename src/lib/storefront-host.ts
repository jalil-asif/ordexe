/**
 * Host classification for multi-tenant storefronts. Pure (no React/Node
 * imports) so the proxy, server components and client code can share it.
 *
 * - App host (`ordexe.app`, `www.`, `localhost`): admin, auth, marketing.
 * - Store subdomain (`<slug>.ordexe.app`): that store's storefront at `/`.
 * - Anything else: a merchant custom domain, looked up via the API.
 *
 * With NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN unset, everything is the app and
 * storefronts stay at `/<slug>` (path mode, used in local development).
 */
export const ROOT_DOMAIN = (
  process.env.NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN ?? ""
).toLowerCase();

export const HOST_MODE_ENABLED = ROOT_DOMAIN !== "";

/** Never store subdomains. Mirrors the API's reserved slug list. */
export const RESERVED_SUBDOMAINS: ReadonlySet<string> = new Set([
  "www", "api", "app", "shops", "media", "mail", "cdn", "static", "assets",
  "status", "dev", "staging", "beta", "admin", "dashboard",
]);

/**
 * First path segments that belong to the app on the app host, so
 * `ordexe.app/<segment>` is never treated as a legacy store link.
 */
export const APP_TOP_LEVEL_SEGMENTS: ReadonlySet<string> = new Set([
  "admin", "onboarding", "invitations", "signin", "signup", "signout",
  "pricing", "contact", "privacy", "security", "terms",
  "first", "second", "third",
  "domain-not-connected", "api", "_next", "images", "videos", "favicon.ico",
]);

/** Request headers set by `src/proxy.ts` (client-supplied values are stripped). */
export const STOREFRONT_HEADERS = {
  mode: "x-storefront-mode",
  slug: "x-storefront-slug",
  host: "x-storefront-host",
  canonicalHost: "x-storefront-canonical-host",
} as const;

export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$/;

/** Lowercases and strips the port: "MyShop.Ordexe.app:443" -> "myshop.ordexe.app". */
export function normalizeHost(raw: string | null | undefined): string {
  return (raw ?? "").trim().toLowerCase().replace(/:\d+$/, "");
}

export type HostKind =
  | { kind: "app" }
  | { kind: "reserved" }
  | { kind: "subdomain"; slug: string }
  | { kind: "custom" };

export function classifyHost(host: string): HostKind {
  if (!HOST_MODE_ENABLED) return { kind: "app" };
  if (
    host === ROOT_DOMAIN ||
    host === `www.${ROOT_DOMAIN}` ||
    host === "localhost" ||
    host === "127.0.0.1"
  ) {
    return { kind: "app" };
  }
  if (host.endsWith(`.${ROOT_DOMAIN}`)) {
    const label = host.slice(0, -(ROOT_DOMAIN.length + 1));
    if (label.includes(".") || RESERVED_SUBDOMAINS.has(label) || !SLUG_RE.test(label)) {
      return { kind: "reserved" };
    }
    return { kind: "subdomain", slug: label };
  }
  return { kind: "custom" };
}

/**
 * How a store address is written around the slug, for inputs and previews:
 * subdomain mode -> { prefix: "", suffix: ".ordexe.app" };
 * path mode      -> { prefix: "ordexe.app/", suffix: "" }.
 */
export function storeAddressParts(): { prefix: string; suffix: string } {
  if (HOST_MODE_ENABLED) return { prefix: "", suffix: `.${ROOT_DOMAIN}` };
  const appHost = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  return { prefix: `${appHost || "ordexe.app"}/`, suffix: "" };
}

/** e.g. "myshop.ordexe.app" (subdomain mode) or "ordexe.app/myshop". */
export function formatStoreAddress(slug: string): string {
  const { prefix, suffix } = storeAddressParts();
  return `${prefix}${slug}${suffix}`;
}
