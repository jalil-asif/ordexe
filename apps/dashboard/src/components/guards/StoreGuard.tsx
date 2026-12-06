"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ApiError } from "@ordexe/shared/lib/https";
import { ErrorState } from "@ordexe/ui/components/error-state";
import { useStoreMemberRole } from "@/hooks/use-team";
import { FullPageLoader } from "./FullPageLoader";

/**
 * A store that doesn't exist or that the user isn't a member of: back to the
 * stores list. Every link and page asks what this member may do, so when that
 * list could not be loaded (an outage, or an API that sends none) it asks to
 * try again, instead of showing a store that says "Access Denied" everywhere.
 */
export function StoreGuard({ children }: { children: React.ReactNode }) {
  const { storeId } = useParams<{ storeId: string }>();
  const router = useRouter();
  const { data, isLoading, error, refetch } = useStoreMemberRole(storeId);
  const notFound = error instanceof ApiError && [400, 403, 404].includes(error.status);

  useEffect(() => {
    if (!notFound) return;
    toast.error("Store not found");
    router.replace("/admin/stores");
  }, [notFound, router]);

  if (isLoading) return <FullPageLoader />;
  // Nothing while leaving.
  if (notFound) return null;
  if (!data?.permissions) {
    return (
      <ErrorState
        title="Can't check your access"
        description="We couldn't load what you may do in this store. Check your internet connection and try again; you are still signed in."
        onRetry={() => void refetch()}
        backHref="/admin/stores"
        backLabel="Back to your stores"
      />
    );
  }
  return children;
}
