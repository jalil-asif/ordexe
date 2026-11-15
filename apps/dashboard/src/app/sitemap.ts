import type { MetadataRoute } from "next";
import { APP_URL } from "@ordexe/shared/lib/constants";

const MARKETING_PAGES = ["/", "/pricing", "/contact", "/privacy", "/terms", "/refund", "/security"];

/** The marketing pages. Each store host serves its own sitemap. */
export default function sitemap(): MetadataRoute.Sitemap {
  return MARKETING_PAGES.map((path) => ({ url: `${APP_URL}${path}` }));
}
