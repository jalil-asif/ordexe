/**
 * Must match the backend StoreRole enum (store-member.entity.ts).
 * Store ownership is tracked separately via stores.creatorId, not as a role.
 */
export const STORE_ROLE = {
  ADMIN: "admin",
  STAFF: "staff",
  VIEWER: "viewer",
} as const;

export type StoreRole = (typeof STORE_ROLE)[keyof typeof STORE_ROLE];

export interface StoreMembership {
  role: StoreRole;
  isOwner: boolean;
}

export interface TeamMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: StoreRole;
  createdAt: string;
}

/**
 * Every invite returned by the API is pending: rows are deleted on
 * accept/reject/revoke, so presence in the list means still outstanding.
 */
export interface TeamInvite {
  id: string;
  email: string;
  role: StoreRole;
  createdAt: string;
}

export interface TeamMembersResponse {
  data: TeamMember[];
  total: number;
}

export interface TeamInvitesResponse {
  data: TeamInvite[];
  total: number;
}

export interface InviteMemberPayload {
  email: string;
  role: StoreRole;
}
