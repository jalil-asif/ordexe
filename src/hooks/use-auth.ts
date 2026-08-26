"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getUser } from "@/services/auth.service";
import type { User } from "@/types/user";

export const authQueryKey = ["auth", "user"] as const;

/**
 * Single source of truth for auth state, backed by TanStack Query cache.
 */
export function useAuth() {
  const { data: user, isLoading, isError } = useQuery({
    queryKey: authQueryKey,
    queryFn: getUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: Infinity,
  });

  return {
    user: user ?? null,
    isLoading,
    isAuthenticated: !!user && !isError,
  };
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
