"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ApiError } from "@ordexe/shared/lib/https";
import { useStoreMemberRole } from "@/hooks/use-team";
import { FullPageLoader } from "./FullPageLoader";

/**
 * A store that doesn't exist or that the user isn't a member of: back to the
 * stores list. On an outage the pages still render and show their own errors.
 */
export function StoreGuard({ children }: { children: React.ReactNode }) {
  const { storeId } = useParams<{ storeId: string }>();
  const router = useRouter();
  const { isLoading, error } = useStoreMemberRole(storeId);
  const notFound = error instanceof ApiError && [400, 403, 404].includes(error.status);

  useEffect(() => {
    if (!notFound) return;
    toast.error("Store not found");
    router.replace("/admin/stores");
  }, [notFound, router]);

  if (isLoading) return <FullPageLoader />;
  // Nothing while leaving.
  if (notFound) return null;
  return children;
}
