import path from "node:path";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const originOf = (url: string | undefined) => {
  try {
    return url ? new URL(url).origin : "";
  } catch {
    return "";
  }
};
const apiOrigin = originOf(process.env.NEXT_PUBLIC_API_BASE_URL);
// The dashboard's design preview is the only page allowed to frame a store.
const dashboardOrigin = originOf(process.env.NEXT_PUBLIC_APP_URL);

// Merchant content may use images, videos and embeds (YouTube, Vimeo,
// Google Maps) from any https host, so those stay open. What the policy
// shuts is script from other origins, plugins, <base> hijacking, posting
// forms elsewhere and framing by anything but the dashboard. Storefronts
// never sign in, so there is no Google or upload host here.
// Next.js inlines its bootstrap scripts, hence 'unsafe-inline' without
// nonces (nonces would force every page to render dynamically).
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  ["connect-src 'self'", apiOrigin, isDev ? "ws: http://localhost:* http://*.localhost:*" : ""]
    .filter(Boolean)
    .join(" "),
  `frame-src https:${isDev ? " http://localhost:* http://*.localhost:*" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  `frame-ancestors 'self'${dashboardOrigin ? ` ${dashboardOrigin}` : ""}`,
  isDev ? "" : "upgrade-insecure-requests",
]
  .filter(Boolean)
  .join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  // Self-contained server build for the Docker image (node server.js).
  output: "standalone",
  // Trace from the workspace root so shared packages and the pnpm store
  // end up in .next/standalone.
  outputFileTracingRoot: path.join(__dirname, "../../"),
  // Workspace packages ship TypeScript source.
  transpilePackages: ["@ordexe/shared", "@ordexe/ui", "@ordexe/commerce"],
  // moment's main file pulls in all ~150 locales (+60 KB gzipped); Turbopack
  // ignores Next's excludeDefaultMomentLocales, so use the build without them.
  turbopack: {
    resolveAlias: { moment: "moment/min/moment.min.js" },
  },
  allowedDevOrigins: process.env.NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN ? [process.env.NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN, `*.${process.env.NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN}`] : [],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.ordexe.app",
        port: "",
        pathname: "**",
      },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // TEMPORARY, until launch: no store page reaches search results, whatever
        // the store's own "allow indexing" says. Delete this entry to go live.
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // The API keeps each store's pages a day: crawlers and a CDN may
        // hold the file for an hour.
        source: "/sitemap.xml",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        // Vercel's CDN may keep a product page for 2 hours, so a price or stock
        // change can show up to 2 hours late. Browsers still ask every time
        // (the page keeps its no-store). Checkout re-prices the bag on the server.
        // Not Cache-Control: on Vercel the page's own no-store overrides a
        // Cache-Control set here. On another server, send CDN-Cache-Control.
        source: "/products/:productSlugOrId",
        headers: [{ key: "Vercel-CDN-Cache-Control", value: "max-age=7200" }],
      },
    ];
  },
};

export default nextConfig;
