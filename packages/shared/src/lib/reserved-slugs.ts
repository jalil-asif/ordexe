/**
 * Store slugs that can never be used: a slug becomes the store's
 * subdomain, so it must not collide with infrastructure hosts or app
 * routes. Keep identical to ordexe-api/src/common/constants/reserved-slugs.ts
 * (the API enforces it; this copy is for the form and host routing).
 */
export const RESERVED_STORE_SLUGS: ReadonlySet<string> = new Set([
  // infrastructure subdomains
  "www", "api", "app", "shops", "media", "mail", "cdn", "static", "assets",
  "status", "dev", "staging", "beta", "ns1", "ns2", "smtp", "ftp",
  "health", "healthz",
  // app routes and product pages
  "admin", "dashboard", "login", "signin", "signup", "signout", "auth",
  "onboarding", "invitations", "billing", "pricing", "contact", "privacy",
  "terms", "security", "help", "support", "blog", "docs", "waitlist",
  "first", "second", "third", "s", "images", "videos", "domain-not-connected",
  "ordexe",
]);
