/**
 * Proves to the API that a request comes from this app's server, so
 * server-rendered storefront pages are not rate limited as a single client
 * (every shopper's page would otherwise share the server's IP).
 *
 * INTERNAL_API_TOKEN is server-only (no NEXT_PUBLIC_ prefix): it is never
 * inlined into browser bundles, and the header is only added on the server.
 */
export function internalApiHeaders(): Record<string, string> {
  const token = process.env.INTERNAL_API_TOKEN;
  if (typeof window !== "undefined" || !token) return {};
  return { "x-internal-token": token };
}
