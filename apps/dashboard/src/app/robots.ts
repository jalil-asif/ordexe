import type { MetadataRoute } from "next";
import { getRequestHost } from "@/lib/request-host.server";

/**
 * One robots.txt per host (the proxy serves this route on every host):
 * the app keeps its dashboard and auth pages out of search results, store
 * hosts allow their catalog, and technical hosts (shops., api.) allow
 * nothing.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { kind, origin } = await getRequestHost();

  if (kind.kind === "reserved") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  if (kind.kind === "app") {
    return {
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/onboarding",
          "/invitations",
          "/signin",
          "/signup",
          "/signout",
          "/domain-not-connected",
          "/first",
          "/second",
          "/third",
        ],
      },
      sitemap: `${origin}/sitemap.xml`,
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/cart", "/checkout", "/orders/"],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
