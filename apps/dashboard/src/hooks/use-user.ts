"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getUser,
  updateUser as updateUserService,
} from "@/services/user.service";
import type { User, UpdateUserPayload } from "@/types/user";
import type { ApiError } from "@ordexe/shared/lib/https";
import { authQueryKey } from "@/hooks/use-auth";

export const userQueryKey = ["user", "me"] as const;

/**
 * Fetch the authenticated user's full profile.
 */
export function useUser() {
  const { data: user, isLoading, isError, error } = useQuery({
    queryKey: userQueryKey,
    queryFn: getUser,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    user: user ?? null,
    isLoading,
    isError,
    error,
  };
}

/**
 * Hook to update the authenticated user's profile.
 */
export function useUpdateUser(
  options?: UseMutationOptions<User, ApiError, UpdateUserPayload>
) {
  const queryClient = useQueryClient();

  return useMutation<User, ApiError, UpdateUserPayload>({
    mutationFn: (payload) => updateUserService(payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: userQueryKey });
      // Also invalidate auth cache so nav-user reflects changes
      queryClient.invalidateQueries({ queryKey: authQueryKey });
      options?.onSuccess?.(...args);
    },
  });
}
