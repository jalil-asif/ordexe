/** Platform-wide role, independent of per-store membership roles. */
export const PLATFORM_ROLE = {
  USER: "user",
  ADMIN: "admin",
} as const;

export type PlatformRole = (typeof PLATFORM_ROLE)[keyof typeof PLATFORM_ROLE];

/** Account status. Must match `UserStatus` in the API. */
export const USER_STATUS = {
  ACTIVE: "active",
  SUSPENDED: "suspended",
  BANNED: "banned",
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  active: "Active",
  suspended: "Suspended",
  banned: "Banned",
};

export const USER_STATUS_COLORS: Record<UserStatus, "success" | "warning" | "destructive"> = {
  active: "success",
  suspended: "warning",
  banned: "destructive",
};

/** Account row in the platform admin user list. */
export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  status: UserStatus;
  platformRole: PlatformRole;
  statusReason: string | null;
  statusChangedAt: string | null;
  createdAt: string;
  ownedStores: number;
  memberships: number;
}

export interface PlatformUsersQuery {
  search?: string;
  status?: UserStatus;
  page?: number;
  limit?: number;
}

export interface UserStore {
  id: string;
  name: string;
  slug: string;
  storeLogo: string | null;
}

export interface User {
  id: string;
  userId: string;
  name: string;
  email: string;
  avatar: string | null;
  googleId: string;
  avatarUrl: string | null;
  phone: string | null;
  status: string;
  platformRole: PlatformRole;
  createdAt: string;
  stores: UserStore[];
}

export interface UpdateUserPayload {
  name?: string;
  phone?: string | null;
  avatarUrl?: string | null;
}
