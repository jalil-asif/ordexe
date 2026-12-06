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

/**
 * A request was refused (403): the member's permissions may have changed since the dashboard last
 * asked, say an admin changed their role. Ask again, so every page follows. The membership
 * query's own answer is left alone, or a refusal there would ask again forever.
 */
export function handleForbidden(queryClient: QueryClient, error: unknown, failedKey?: readonly unknown[]) {
  if (!(error instanceof ApiError) || error.status !== 403 || error.code !== "FORBIDDEN") return;
  // ["team", storeId, "me"] is the membership: see teamKeys.me.
  const isMembership = (key: readonly unknown[]) => key[0] === "team" && key[2] === "me";
  if (failedKey && isMembership(failedKey)) return;
  // A request already on its way is left alone: six refusals at once are one question, not six.
  void queryClient.invalidateQueries({ predicate: (query) => isMembership(query.queryKey) }, { cancelRefetch: false });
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
          handleForbidden(client, error, query.queryKey);
        },
      }),
      mutationCache: new MutationCache({
        onError: (error) => {
          handleSignedOut(client, error);
          handleForbidden(client, error);
        },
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
