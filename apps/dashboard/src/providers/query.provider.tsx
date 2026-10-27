"use client";

import React, { useState } from "react";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { ApiError } from "@ordexe/shared/lib/https";
import { isProtectedRoute, ROUTES } from "@/lib/auth/routes";
import { authQueryKey, isSignedOutError } from "@/hooks/use-auth";

let redirectingToSignIn = false;

/**
 * A dashboard request answered 401: the session expired or was revoked
 * (sign out everywhere, suspension). Send the user to sign in once, coming
 * back to the same page, instead of failing every click with "Unauthorized".
 * The auth query itself is left to AuthGuard.
 */
function handleSignedOut(queryClient: QueryClient, error: unknown) {
  if (!isSignedOutError(error) || redirectingToSignIn) return;
  if (typeof window === "undefined") return;
  const { pathname, search } = window.location;
  if (!isProtectedRoute(pathname)) return;

  redirectingToSignIn = true;
  queryClient.clear();
  const callbackUrl = encodeURIComponent(`${pathname}${search}`);
  // A full page load on purpose: it drops every in-memory state of the old
  // session, and the proxy re-checks the cookie on the way in.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`${ROUTES.SIGNIN}?callbackUrl=${callbackUrl}`);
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
