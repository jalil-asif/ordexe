"use client";

import { NotFoundState, OrdexeBrand } from "@ordexe/ui/components/not-found-state";

/**
 * Any unknown address on the marketing site. The signed-in app has its own
 * (AdminNotFound). Shown by app/not-found.tsx through LazyMarketingNotFound.
 */
export default function MarketingNotFound() {
  return (
    <NotFoundState
      brand={<OrdexeBrand href="/" />}
      title="We can't find that page."
      description="The link may be old, or the page may have moved."
      action={{ href: "/", label: "Create your online store" }}
    />
  );
}
