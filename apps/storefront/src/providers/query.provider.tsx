"use client";

import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiError } from "@ordexe/shared/lib/https";

/** Retry outages once; a 4xx answer will not change by asking again. */
const retryOutagesOnce = (failureCount: number, error: unknown) =>
  failureCount < 1 &&
  !(error instanceof ApiError && error.status >= 400 && error.status < 500);

/** Storefront queries: public data only, so there is no session to handle. */
export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: retryOutagesOnce,
            // A failed query is not asked again by every component that mounts
            // on it. The checkout form did, which put the page back to its
            // loading skeleton and unmounted the form: requests in a loop.
            retryOnMount: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
