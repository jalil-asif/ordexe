"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStoreCreation } from "@/hooks/use-stores";

/**
 * The create-store pages opened by URL on a plan that allows no other store:
 * back to the store list, with the upgrade dialog saying why.
 */
export function StoreCreationGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { locked, start } = useStoreCreation();
  // Decided once, as the page opens (AuthGuard has loaded the user by then):
  // the store created here makes the plan full, which must not send its new
  // owner away.
  const [lockedOnEntry] = useState(locked);

  useEffect(() => {
    if (!lockedOnEntry) return;
    start();
    router.replace("/admin/stores");
  }, [lockedOnEntry, start, router]);

  if (lockedOnEntry) return null;
  return children;
}
