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

// Merchant images and the design preview (an iframe of the store, on any
// https host once a custom domain is connected) stay open. What the policy
// shuts is script from other origins, plugins, <base> hijacking, posting
// forms elsewhere and being framed by anyone.
// Next.js inlines its bootstrap scripts, hence 'unsafe-inline' without
// nonces (nonces would force every page to render dynamically).
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://accounts.google.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  [
    "connect-src 'self'",
    apiOrigin,
    "https://accounts.google.com",
    // Presigned uploads go straight to the R2 bucket.
    "https://*.r2.cloudflarestorage.com",
    isDev ? "ws: http://localhost:* http://*.localhost:*" : "",
  ]
    .filter(Boolean)
    .join(" "),
  `frame-src https:${isDev ? " http://localhost:* http://*.localhost:*" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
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
        // TEMPORARY, until launch: not even the landing and legal pages reach
        // search results. Delete this entry to go live.
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
