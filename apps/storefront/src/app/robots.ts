import type { MetadataRoute } from "next";
import { getRequestHost } from "@/lib/request-host.server";

/**
 * One robots.txt per host (the proxy serves this route on every host):
 * store hosts allow their catalog; technical hosts (shops., api.) and the
 * bare root allow nothing.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { kind, origin } = await getRequestHost();

  if (kind.kind !== "subdomain" && kind.kind !== "custom") {
    return { rules: { userAgent: "*", disallow: "/" } };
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
