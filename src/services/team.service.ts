import { api } from "@/lib/https";
import type {
  StoreMembership,
  TeamMembersResponse,
  TeamInvitesResponse,
  InviteMemberPayload,
} from "@/types/team";

export const getMyMembership = (storeId: string) =>
  api.get<StoreMembership>(`/stores/${storeId}/members/me`);

export const getTeamMembers = (storeId: string) =>
  api.get<TeamMembersResponse>(`/stores/${storeId}/members`);

export const removeMember = (storeId: string, memberId: string) =>
  api.delete(`/stores/${storeId}/members/${memberId}`);

export const getTeamInvites = (storeId: string) =>
  api.get<TeamInvitesResponse>(`/stores/${storeId}/invites`);

export const inviteMember = (storeId: string, payload: InviteMemberPayload) =>
  api.post(`/stores/${storeId}/invites`, payload);

export const revokeInvite = (storeId: string, inviteId: string) =>
  api.delete(`/stores/${storeId}/invites/${inviteId}`);

export const resendInvite = (storeId: string, inviteId: string) =>
  api.post(`/stores/${storeId}/invites/${inviteId}/resend`);
