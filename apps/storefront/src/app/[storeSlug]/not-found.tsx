"use client";

import dynamic from "next/dynamic";
import { DEFAULT_BRAND_COLOR } from "@ordexe/shared/lib/constants";
import { useStoreSummary } from "@/components/features/storefront/shared/StoreSummaryProvider";

// The store's colour, held until the page's own code has loaded, so a slow phone
// sees the store and not a blank page.
function Waiting() {
  const store = useStoreSummary();
  return <main className="min-h-dvh" style={{ backgroundColor: store?.brandColor ?? DEFAULT_BRAND_COLOR }} />;
}

// A missing page inside a store. Its code is loaded only when a 404 is drawn: a not-found file is part
// of every page of the app, so a page written out here would weigh on all of them.
export default dynamic(() => import("@/components/features/storefront/shared/StoreNotFoundPage"), {
  loading: Waiting,
});
