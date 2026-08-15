"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getUser } from "@/services/auth.service";

export const authQueryKey = ["auth", "user"] as const;

/**
 * Single source of truth for auth state, backed by TanStack Query cache.
 * Call this from any component — the query is deduped and cached automatically.
 */
export function useAuth() {
  const { data: user, isLoading, isError } = useQuery({
    queryKey: authQueryKey,
    queryFn: getUser,
    retry: false, // Don't retry on 401
    staleTime: 5 * 60 * 1000, // Cache session for 5 minutes
    gcTime: Infinity, // Never garbage-collect auth data while the app is open
  });

  return {
    user: user ?? null,
    isLoading,
    isAuthenticated: !!user && !isError,
  };
}

/**
 * Imperatively clear auth state from any component or callback.
 * Clears the cache entry and prevents automatic refetch.
 */
export function useAuthActions() {
  const queryClient = useQueryClient();

  const clearAuth = () => {
    queryClient.setQueryData(authQueryKey, null);
  };

  const invalidateAuth = () => {
    queryClient.invalidateQueries({ queryKey: authQueryKey });
  };

  return { clearAuth, invalidateAuth };
}
