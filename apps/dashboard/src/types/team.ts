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

/**
 * Whether this member counts as an admin: the owner, or the admin role. The one
 * place that says so; the API's admin permissions go to the same people.
 */
export function isAdminMember(membership: StoreMembership | null | undefined): boolean {
  return Boolean(membership?.isOwner || membership?.role === STORE_ROLE.ADMIN);
}

export interface TeamMember {
  id: number;
  publicId: string;
  userId: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: StoreRole;
  /** The store owner (creator); cannot be removed or changed here. */
  isOwner: boolean;
  /** "suspended" = paused because the plan has no free seat. */
  status: "active" | "suspended";
  createdAt: string;
}

/**
 * Rows are deleted on accept/reject/revoke, so every invite returned is
 * outstanding. Expired invites stay listed so they can be renewed.
 */
export interface TeamInvite {
  id: number;
  publicId: string;
  email: string;
  role: StoreRole;
  createdAt: string;
  expiresAt: string;
  isExpired: boolean;
}

/** An invitation addressed to the signed-in user. */
export interface ReceivedInvitation {
  id: number;
  publicId: string;
  role: StoreRole;
  createdAt: string;
  expiresAt: string;
  store: {
    id: number;
    publicId: string;
    name: string;
    slug: string;
    storeLogo: string | null;
  };
  invitedBy: { name: string } | null;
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
  /** Shown in the invitation email. */
  message?: string;
}
