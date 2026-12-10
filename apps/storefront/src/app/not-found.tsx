"use client";

import dynamic from "next/dynamic";
import { DEFAULT_BRAND_COLOR } from "@ordexe/shared/lib/constants";

// A path outside any store, or a store that does not exist. The page's code is
// loaded only when a 404 is drawn: a not-found file is part of every page of the
// app, so a page written out here would weigh on all of them (about 1 KB of every
// page's data, even as a server file). Ordexe's blue is held until it has loaded,
// so a slow phone does not see a blank page.
export default dynamic(() => import("@/components/features/storefront/shared/NoSuchStorePage"), {
  loading: () => <main className="min-h-dvh" style={{ backgroundColor: DEFAULT_BRAND_COLOR }} />,
});
