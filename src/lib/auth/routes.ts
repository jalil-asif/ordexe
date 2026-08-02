/**
 * Centralized route configuration for authentication and authorization.
 * Single source of truth — used by both middleware and guard components.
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
  '/signout',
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

/**
 * Check if a pathname is a protected route that requires authentication.
 */
export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
