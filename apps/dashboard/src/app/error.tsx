"use client";

import { ErrorState } from "@/components/common/ErrorState";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <ErrorState
      onRetry={retry}
      backHref="/"
      backLabel="Return to Home"
      digest={error.digest}
    />
  );
}
