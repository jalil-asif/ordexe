"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useStorefrontPath } from "./StorefrontBaseProvider";

/** The bag page has no footer. What it wraps is still rendered on the server. */
export function HideOnCart({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const sp = useStorefrontPath();
  // The bag's own address only: a product or category named "cart" keeps its footer.
  return pathname === sp("/cart") ? null : children;
}
