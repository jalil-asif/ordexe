"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getUser } from "@/services/auth.service";
import type { User } from "@/types/user";
import { ApiError } from "@ordexe/shared/lib/https";

export const authQueryKey = ["auth", "user"] as const;

/**
 * Single source of truth for auth state, backed by TanStack Query cache.
 */
export function useAuth() {
  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: authQueryKey,
    queryFn: getUser,
    // Signed out is an answer, not a failure; retry only outages.
    retry: (failureCount, err) => !isSignedOutError(err) && failureCount < 2,
    staleTime: 5 * 60 * 1000,
    gcTime: Infinity,
  });

  // The API could not be reached (network or 5xx): the session may be fine,
  // so do not send the user to sign in.
  const isUnavailable = !!error && !isSignedOutError(error);

  return {
    user: user ?? null,
    isLoading,
    isAuthenticated: !!user && !error,
    isUnavailable,
    retry: refetch,
  };
}

/**
 * 401: the session is missing, expired or revoked. (403 means signed in but
 * not allowed, e.g. a staff member opening an admin-only page.)
 */
export function isSignedOutError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

/**
 * Pre-populate auth cache with user data from login response.
 * This prevents blank screens — the destination page finds data already in cache.
 */
export function useAuthLogin() {
  const queryClient = useQueryClient();

  const setAuthUser = (user: User) => {
    // Clear all existing caches (stores, products, etc.) to prevent leaking previous user's data
    queryClient.clear();
    queryClient.setQueryData(authQueryKey, user);
  };

  return { setAuthUser };
}

/**
 * Imperatively clear auth state from any component or callback.
 */
export function useAuthActions() {
  const queryClient = useQueryClient();

  const clearAuth = () => {
    queryClient.clear();
  };

  const invalidateAuth = () => {
    queryClient.invalidateQueries({ queryKey: authQueryKey });
  };

  return { clearAuth, invalidateAuth };
}
