"use client";

import React, { useState } from "react";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { ApiError } from "@ordexe/shared/lib/https";
import { isProtectedRoute } from "@/lib/auth/routes";
import { signOut } from "@/lib/auth/sign-out";
import { authQueryKey, isSignedOutError } from "@/hooks/use-auth";

/**
 * A dashboard request answered 401: the session expired, was revoked (sign
 * out everywhere, suspension) or its user is gone. Sign out at once, coming
 * back to the same page after signing in, instead of failing every click
 * with "Unauthorized". The auth query itself is left to AuthGuard.
 */
function handleSignedOut(queryClient: QueryClient, error: unknown) {
  if (!isSignedOutError(error) || typeof window === "undefined") return;
  const { pathname, search } = window.location;
  // On sign-in and public pages a 401 only means "not signed in".
  if (!isProtectedRoute(pathname)) return;
  void signOut(queryClient, `${pathname}${search}`);
}

/** Retry outages once; a 4xx answer will not change by asking again. */
const retryOutagesOnce = (failureCount: number, error: unknown) =>
  failureCount < 1 &&
  !(error instanceof ApiError && error.status >= 400 && error.status < 500);

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    const client: QueryClient = new QueryClient({
      queryCache: new QueryCache({
        onError: (error, query) => {
          if (query.queryKey[0] === authQueryKey[0]) return;
          handleSignedOut(client, error);
        },
      }),
      mutationCache: new MutationCache({
        onError: (error) => handleSignedOut(client, error),
      }),
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000, // 1 minute default stale time
          refetchOnWindowFocus: false, // Prevent unwanted refetching when switching tabs
          retry: retryOutagesOnce,
        },
      },
    });
    return client;
  });

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
