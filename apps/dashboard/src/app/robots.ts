import type { MetadataRoute } from "next";
import { APP_URL } from "@ordexe/shared/lib/constants";

/** The marketing pages are public; dashboard and sign-in pages are not. */
export default function robots(): MetadataRoute.Robots {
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
        "/first",
        "/second",
        "/third",
      ],
    },
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
