import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { APP_URL, STOREFRONT_URL } from "@ordexe/shared/lib/constants";
import {
  ROOT_DOMAIN,
  STOREFRONT_HEADERS,
  classifyHost,
  isStoreLabel,
  normalizeHost,
} from "@ordexe/shared/lib/storefront-host";
import { resolveHostCached } from "@/lib/resolve-host-cache";

/**
 * Routes each storefront request by Host:
 *
 * - Store subdomain or custom domain: rewritten to `/<slug>/...` so the
 *   `[storeSlug]` routes render it, or 301 to the store's canonical host.
 * - Reserved host (`shops.`, `api.`, ...) or unknown custom domain: the
 *   "not connected" page (404).
 * - Apex (development only; the dashboard owns it in production):
 *   `/<slug>/...` moves to the store's subdomain, anything else to the app.
 * - Path mode (no root domain): served as-is under `/<slug>`.
 */
export async function proxy(request: NextRequest) {
  const host = normalizeHost(request.headers.get("host"));
  const kind = classifyHost(host);
  const { pathname, search } = request.nextUrl;

  if (kind.kind === "path") {
    return NextResponse.next({
      request: {
        headers: storefrontHeaders(request, {
          [STOREFRONT_HEADERS.mode]: "path",
          [STOREFRONT_HEADERS.host]: host,
        }),
      },
    });
  }
  if (kind.kind === "apex") return handleApex(pathname, search, request.method);
  if (kind.kind === "reserved") return rewriteNotConnected(request, host);

  const resolved = await resolveHostCached(host);
  const slug =
    resolved && resolved !== "error"
      ? resolved.slug
      : kind.kind === "subdomain"
        ? kind.slug // subdomains keep working if the API is briefly down
        : null;

  if (!slug) {
    return resolved === "error"
      ? new NextResponse("Storefront temporarily unavailable", {
          status: 503,
          headers: { "Retry-After": "5" },
        })
      : rewriteNotConnected(request, host);
  }

  const canonicalHost =
    resolved && resolved !== "error" ? resolved.canonicalHost : host;
  if (canonicalHost !== host) {
    return redirectTo(storeOrigin(canonicalHost), pathname, search, request.method);
  }

  const url = internalUrl(request);
  url.pathname = pathname === "/" ? `/${slug}` : `/${slug}${pathname}`;
  return NextResponse.rewrite(url, {
    request: {
      headers: storefrontHeaders(request, {
        [STOREFRONT_HEADERS.mode]: "host",
        [STOREFRONT_HEADERS.slug]: slug,
        [STOREFRONT_HEADERS.host]: host,
        [STOREFRONT_HEADERS.canonicalHost]: canonicalHost,
      }),
    },
  });
}

/** The root host has no store: send `/<slug>/...` to the store, the rest to the app. */
function handleApex(pathname: string, search: string, method: string) {
  const first = pathname.split("/")[1] ?? "";
  if (first && isStoreLabel(first)) {
    const rest = pathname.slice(first.length + 1) || "/";
    return redirectTo(storeOrigin(`${first}.${ROOT_DOMAIN}`), rest, search, method);
  }
  return redirectTo(new URL(APP_URL).origin, pathname, search, method);
}

/** Store hosts are HTTPS in production; in development keep this app's port. */
function storeOrigin(host: string): string {
  if (process.env.NODE_ENV === "production") return `https://${host}`;
  const storefront = new URL(STOREFRONT_URL);
  return `${storefront.protocol}//${host}${storefront.port ? `:${storefront.port}` : ""}`;
}

/**
 * Rewrite target on the server's own origin. Next treats a rewrite as
 * internal only if its origin matches the server's (built from HOSTNAME and
 * PORT); otherwise it proxies it as an external request.
 *
 * Run the server with HOSTNAME=0.0.0.0 (as the Dockerfile does) or unset.
 * Don't bind to 127.0.0.1: Next rewrites that to "localhost" in request
 * URLs but not in its own origin check, so store hosts would loop.
 */
function internalUrl(request: NextRequest) {
  return new URL(request.url);
}

/** Copies request headers, dropping any client-supplied storefront headers. */
function storefrontHeaders(request: NextRequest, values: Record<string, string>) {
  const headers = new Headers(request.headers);
  for (const name of Object.values(STOREFRONT_HEADERS)) headers.delete(name);
  for (const [name, value] of Object.entries(values)) headers.set(name, value);
  return headers;
}

function redirectTo(origin: string, pathname: string, search: string, method: string) {
  const isRead = method === "GET" || method === "HEAD";
  // 308 keeps the method and body for non-GET requests.
  const response = NextResponse.redirect(`${origin}${pathname}${search}`, isRead ? 301 : 308);
  // Browsers may cache a 301 indefinitely; bound it so a store that changes
  // or removes its custom domain is not stranded on the old address.
  response.headers.set("Cache-Control", "public, max-age=3600");
  return response;
}

function rewriteNotConnected(request: NextRequest, host: string) {
  const url = internalUrl(request);
  url.pathname = "/domain-not-connected";
  url.search = "";
  return NextResponse.rewrite(url, {
    request: {
      headers: storefrontHeaders(request, {
        [STOREFRONT_HEADERS.mode]: "none",
        [STOREFRONT_HEADERS.host]: host,
      }),
    },
  });
}

/**
 * Static files and the health check are served as-is on every host (never
 * rewritten under a store slug). Folders match whole segments, so a store
 * slug such as `apisale` still goes through the proxy.
 */
export const config = {
  matcher: [
    "/((?!(?:api|_next|healthz|images|\\.well-known)(?:/|$)|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|webm|txt|xml|json)$).*)",
  ],
};
