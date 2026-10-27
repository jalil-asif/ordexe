import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isAuthRoute, isProtectedRoute, ROUTES } from '@/lib/auth/routes';
import {
  APP_TOP_LEVEL_SEGMENTS,
  HOST_MODE_ENABLED,
  ROOT_DOMAIN,
  SLUG_RE,
  STOREFRONT_HEADERS,
  classifyHost,
  normalizeHost,
} from '@ordexe/shared/lib/storefront-host';
import { resolveHostCached } from '@/lib/resolve-host-cache';

/**
 * Edge proxy: routes each request by Host, then protects app routes.
 *
 * - App host: auth redirects (cookie presence only; guards verify the JWT),
 *   plus 301 from legacy `ordexe.app/<slug>/...` links to the store's host.
 * - Store subdomain or custom domain: rewritten to `/<slug>/...` so the
 *   `[storeSlug]` routes render it, or 301 to the store's canonical host.
 * - Unknown custom domain: friendly "not connected" page (404).
 */
export async function proxy(request: NextRequest) {
  const host = normalizeHost(request.headers.get('host'));
  const kind = classifyHost(host);

  if (kind.kind === 'app') return handleAppHost(request, host);
  if (kind.kind === 'reserved') return rewriteNotConnected(request, host);

  const resolved = await resolveHostCached(host);
  const slug =
    resolved && resolved !== 'error'
      ? resolved.slug
      : kind.kind === 'subdomain'
        ? kind.slug // subdomains keep working if the API is briefly down
        : null;

  if (!slug) {
    return resolved === 'error'
      ? new NextResponse('Storefront temporarily unavailable', {
          status: 503,
          headers: { 'Retry-After': '5' },
        })
      : rewriteNotConnected(request, host);
  }

  const canonicalHost =
    resolved && resolved !== 'error' ? resolved.canonicalHost : host;
  const { pathname, search } = request.nextUrl;
  if (canonicalHost !== host) {
    return redirectToHost(canonicalHost, pathname, search, request.method);
  }

  const url = internalUrl(request);
  url.pathname = pathname === '/' ? `/${slug}` : `/${slug}${pathname}`;
  return NextResponse.rewrite(url, {
    request: {
      headers: storefrontHeaders(request, {
        [STOREFRONT_HEADERS.mode]: 'host',
        [STOREFRONT_HEADERS.slug]: slug,
        [STOREFRONT_HEADERS.host]: host,
        [STOREFRONT_HEADERS.canonicalHost]: canonicalHost,
      }),
    },
  });
}

async function handleAppHost(request: NextRequest, host: string) {
  const { pathname, search, searchParams } = request.nextUrl;

  // One address for the app: www.ordexe.app would otherwise be a duplicate.
  if (HOST_MODE_ENABLED && host === `www.${ROOT_DOMAIN}`) {
    return redirectToHost(ROOT_DOMAIN, pathname, search, request.method);
  }

  // Legacy storefront links (ordexe.app/<slug>/...) move to the store host.
  const first = pathname.split('/')[1] ?? '';
  if (
    HOST_MODE_ENABLED &&
    first &&
    !APP_TOP_LEVEL_SEGMENTS.has(first) &&
    SLUG_RE.test(first)
  ) {
    const resolved = await resolveHostCached(`${first}.${ROOT_DOMAIN}`);
    if (resolved !== null) {
      const rest = pathname.slice(first.length + 1) || '/';
      // When the API is down the target is a guess: redirect temporarily so
      // browsers do not cache it.
      return resolved === 'error'
        ? redirectToHost(`${first}.${ROOT_DOMAIN}`, rest, search, request.method, {
            permanent: false,
          })
        : redirectToHost(resolved.canonicalHost, rest, search, request.method);
    }
    // Unknown slug: fall through; the storefront route renders its 404.
  }

  const hasToken = request.cookies.has('accessToken');

  // Authenticated user visiting auth pages (signin, signup) -> dashboard
  if (isAuthRoute(pathname) && hasToken) {
    return NextResponse.redirect(new URL(ROUTES.DEFAULT_AUTHENTICATED, request.url));
  }

  // Unauthenticated user visiting protected pages -> signin with callbackUrl
  if (isProtectedRoute(pathname) && !hasToken) {
    const signinUrl = new URL(ROUTES.SIGNIN, request.url);
    if (pathname !== ROUTES.DEFAULT_AUTHENTICATED) {
      const fullPath = searchParams.toString()
        ? `${pathname}?${searchParams.toString()}`
        : pathname;
      signinUrl.searchParams.set('callbackUrl', fullPath);
    }
    return NextResponse.redirect(signinUrl);
  }

  return NextResponse.next({
    request: {
      headers: storefrontHeaders(request, {
        [STOREFRONT_HEADERS.mode]: 'path',
        [STOREFRONT_HEADERS.host]: host,
      }),
    },
  });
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

function redirectToHost(
  host: string,
  pathname: string,
  search: string,
  method: string,
  { permanent = true }: { permanent?: boolean } = {},
) {
  // Production is always HTTPS; in development keep the app's port.
  const app = new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000');
  const isProduction = process.env.NODE_ENV === 'production';
  const origin = isProduction
    ? `https://${host}`
    : `${app.protocol}//${host}${app.port ? `:${app.port}` : ''}`;
  const isRead = method === 'GET' || method === 'HEAD';
  // 308/307 keep the method and body for non-GET requests.
  const status = permanent ? (isRead ? 301 : 308) : 307;
  const response = NextResponse.redirect(`${origin}${pathname}${search}`, status);
  // Browsers may cache a 301 indefinitely; bound it so a store that changes
  // or removes its custom domain is not stranded on the old address.
  response.headers.set(
    'Cache-Control',
    permanent ? 'public, max-age=3600' : 'no-store',
  );
  return response;
}

function rewriteNotConnected(request: NextRequest, host: string) {
  const url = internalUrl(request);
  url.pathname = '/domain-not-connected';
  url.search = '';
  return NextResponse.rewrite(url, {
    request: {
      headers: storefrontHeaders(request, {
        [STOREFRONT_HEADERS.mode]: 'none',
        [STOREFRONT_HEADERS.host]: host,
      }),
    },
  });
}

/**
 * Static files are served as-is on every host (never rewritten under a
 * store slug): Next assets, public images/videos, favicon, robots, etc.
 */
export const config = {
  matcher: [
    '/((?!api|_next|favicon|images|videos|robots\\.txt|sitemap\\.xml|\\.well-known|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|webm|txt|xml|json)$).*)',
  ],
};
