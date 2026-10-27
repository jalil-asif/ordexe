"use client";

import { ErrorState } from "@ordexe/ui/components/error-state";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <ErrorState onRetry={retry} backHref="/" backLabel="Back" digest={error.digest} />
  );
}
