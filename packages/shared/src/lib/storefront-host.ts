/**
 * Host classification for the storefront app. Pure (no React/Node imports)
 * so the proxy, server components and client code can share it.
 *
 * - Store subdomain (`<slug>.ordexe.app`): that store's storefront at `/`.
 * - Apex (`ordexe.app`, `www.`, `localhost`): no store; in production the
 *   dashboard owns it, so the storefront only sees it in development.
 * - Reserved label (`shops.`, `api.`, ...): never a store.
 * - Anything else: a merchant custom domain, looked up via the API.
 *
 * With NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN unset, stores are served at
 * `/<slug>` on one host (path mode, used in local development).
 */
import { STOREFRONT_URL } from "./constants";
import { RESERVED_STORE_SLUGS } from "./reserved-slugs";

export const ROOT_DOMAIN = (
  process.env.NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN ?? ""
).toLowerCase();

export const HOST_MODE_ENABLED = ROOT_DOMAIN !== "";

/** Never store subdomains. */
export const RESERVED_SUBDOMAINS = RESERVED_STORE_SLUGS;

/** A label that can be a store's subdomain. */
export function isStoreLabel(label: string): boolean {
  return SLUG_RE.test(label) && !RESERVED_SUBDOMAINS.has(label);
}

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
  | { kind: "path" }
  | { kind: "apex" }
  | { kind: "reserved" }
  | { kind: "subdomain"; slug: string }
  | { kind: "custom" };

export function classifyHost(host: string): HostKind {
  if (!HOST_MODE_ENABLED) return { kind: "path" };
  if (
    host === ROOT_DOMAIN ||
    host === `www.${ROOT_DOMAIN}` ||
    host === "localhost" ||
    host === "127.0.0.1"
  ) {
    return { kind: "apex" };
  }
  if (host.endsWith(`.${ROOT_DOMAIN}`)) {
    const label = host.slice(0, -(ROOT_DOMAIN.length + 1));
    if (label.includes(".") || !isStoreLabel(label)) {
      return { kind: "reserved" };
    }
    return { kind: "subdomain", slug: label };
  }
  return { kind: "custom" };
}

/**
 * How a store address is written around the slug, for inputs and previews:
 * subdomain mode -> { prefix: "", suffix: ".ordexe.app" };
 * path mode      -> { prefix: "localhost:3001/", suffix: "" }.
 */
export function storeAddressParts(): { prefix: string; suffix: string } {
  if (HOST_MODE_ENABLED) return { prefix: "", suffix: `.${ROOT_DOMAIN}` };
  return { prefix: `${new URL(STOREFRONT_URL).host}/`, suffix: "" };
}

/** e.g. "myshop.ordexe.app" (subdomain mode) or "ordexe.app/myshop". */
export function formatStoreAddress(slug: string): string {
  const { prefix, suffix } = storeAddressParts();
  return `${prefix}${slug}${suffix}`;
}
