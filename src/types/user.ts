/** Platform-wide role, independent of per-store membership roles. */
export const PLATFORM_ROLE = {
  USER: "user",
  ADMIN: "admin",
} as const;

export type PlatformRole = (typeof PLATFORM_ROLE)[keyof typeof PLATFORM_ROLE];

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
