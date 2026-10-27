import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getPlatformUsers,
  updatePlatformUserStatus,
} from "@/services/platform-user.service";
import type { ApiError } from "@ordexe/shared/lib/https";
import type { PlatformUser, PlatformUsersQuery, UserStatus } from "@/types/user";

export const platformUserKeys = {
  all: ["platform", "users"] as const,
  list: (query: PlatformUsersQuery) => ["platform", "users", "list", query] as const,
};

export function usePlatformUsers(query: PlatformUsersQuery) {
  return useQuery({
    queryKey: platformUserKeys.list(query),
    queryFn: () => getPlatformUsers(query),
    placeholderData: keepPreviousData,
  });
}

export function useUpdatePlatformUserStatus() {
  const queryClient = useQueryClient();
  return useMutation<
    PlatformUser,
    ApiError,
    { userId: string; status: UserStatus; reason?: string }
  >({
    mutationFn: ({ userId, ...payload }) => updatePlatformUserStatus(userId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: platformUserKeys.all });
    },
  });
}
