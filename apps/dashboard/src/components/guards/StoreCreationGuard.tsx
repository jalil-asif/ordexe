"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStoreCreation } from "@/hooks/use-stores";

/**
 * The create-store pages opened by URL on a plan that allows no other store:
 * back to the store list, with the upgrade dialog saying why.
 */
export function StoreCreationGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { locked, start } = useStoreCreation();

  useEffect(() => {
    if (!locked) return;
    start();
    router.replace("/admin/stores");
  }, [locked, start, router]);

  if (locked) return null;
  return children;
}
