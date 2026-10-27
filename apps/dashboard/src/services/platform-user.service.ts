import { api } from "@ordexe/shared/lib/https";
import type { Paginated } from "@/types/billing";
import type { PlatformUser, PlatformUsersQuery, UserStatus } from "@/types/user";

export const getPlatformUsers = (query: PlatformUsersQuery = {}) => {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.status) params.set("status", query.status);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  const qs = params.toString();
  return api.get<Paginated<PlatformUser>>(`/platform/users${qs ? `?${qs}` : ""}`);
};

export const updatePlatformUserStatus = (
  userId: string,
  payload: { status: UserStatus; reason?: string },
) => api.patch<PlatformUser>(`/platform/users/${userId}/status`, payload);
