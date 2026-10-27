"use client";

import { ErrorState } from "@/components/common/ErrorState";

/** Dashboard pages: keep merchants one click from their stores. */
export default function DashboardError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <ErrorState
      description="This part of your dashboard couldn't be loaded. Your data is safe; please try again."
      onRetry={retry}
      backHref="/admin/stores"
      backLabel="Go to my stores"
      digest={error.digest}
    />
  );
}
