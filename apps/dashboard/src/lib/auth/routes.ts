/**
 * Centralized route configuration for authentication and authorization.
 * Single source of truth — used by both proxy and guard components.
 */

/**
 * Routes only accessible to UNAUTHENTICATED users.
 * Authenticated users hitting these routes are redirected to the dashboard.
 */
export const AUTH_ROUTES: readonly string[] = ['/signin', '/signup'];

/**
 * Route prefixes that require authentication.
 * Unauthenticated users hitting these routes are redirected to /signin.
 */
export const PROTECTED_ROUTE_PREFIXES: readonly string[] = [
  '/admin',
  '/onboarding',
  '/invitations',
  '/signout',
];

/**
 * Protected prefixes a signed-in user without any store may still visit
 * (everything else sends them to onboarding).
 */
export const STORELESS_ROUTE_PREFIXES: readonly string[] = [
  '/onboarding',
  '/invitations',
];

/**
 * Default redirect destinations used across the app.
 */
export const ROUTES = {
  /** Login page */
  SIGNIN: '/signin',
  /** Default page for authenticated users (store list) */
  DEFAULT_AUTHENTICATED: '/admin/stores',
  /** Landing / home page */
  HOME: '/',
} as const;

/**
 * Check if a pathname is an auth-only route (signin, signup).
 * These routes should only be accessible to unauthenticated users.
 */
export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

/** Whether a user who has no store yet may stay on this path. */
export function isStorelessRoute(pathname: string): boolean {
  return STORELESS_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Check if a pathname is a protected route that requires authentication.
 */
export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Returns `callbackUrl` only when it is a same-origin, in-app path, so a
 * crafted link (`?callbackUrl=https://evil.com` or `//evil.com`) can never
 * send a freshly signed-in user to another site. Falls back otherwise.
 */
export function getSafeCallbackUrl(
  callbackUrl: string | null | undefined,
  fallback: string = ROUTES.DEFAULT_AUTHENTICATED,
): string {
  if (!callbackUrl) return fallback;

  // Must be a root-relative path; reject protocol-relative and backslash
  // variants that browsers normalize into another origin.
  if (
    !callbackUrl.startsWith('/') ||
    callbackUrl.startsWith('//') ||
    callbackUrl.includes('\\')
  ) {
    return fallback;
  }

  try {
    const base = 'http://localhost';
    const url = new URL(callbackUrl, base);
    if (url.origin !== base) return fallback;
    // Dot segments can normalize "/..//evil.com" into "//evil.com".
    if (url.pathname.startsWith('//')) return fallback;
    if (isAuthRoute(url.pathname)) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
