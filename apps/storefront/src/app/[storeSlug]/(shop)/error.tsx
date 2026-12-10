"use client";

import { ErrorState } from "@ordexe/ui/components/error-state";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

/** Storefront pages; "back" goes to the store's home on its own host. */
export default function StorefrontError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const sp = useStorefrontPath();
  return (
    <ErrorState
      description="This store page couldn't be loaded right now. Please try again in a moment."
      onRetry={retry}
      backHref={sp("/")}
      backLabel="Back to the store"
      digest={error.digest}
    />
  );
}
