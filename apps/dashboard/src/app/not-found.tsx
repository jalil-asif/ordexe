import type { Metadata } from "next";
import LazyMarketingNotFound from "@/components/layouts/LazyMarketingNotFound";

export const metadata: Metadata = { title: "Page not found - Ordexe" };

// Any unknown address on the marketing site.
export default function NotFound() {
  return <LazyMarketingNotFound />;
}
