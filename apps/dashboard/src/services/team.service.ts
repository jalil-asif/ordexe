import { api } from "@ordexe/shared/lib/https";
import type {
  StoreMembership,
  TeamMembersResponse,
  TeamInvitesResponse,
  InviteMemberPayload,
  ReceivedInvitation,
  StoreRole,
  TeamInvite,
} from "@/types/team";

export const getMyMembership = (storeId: string) =>
  api.get<StoreMembership>(`/stores/${storeId}/members/me`);

export const getTeamMembers = (storeId: string) =>
  api.get<TeamMembersResponse>(`/stores/${storeId}/members`);

export const removeMember = (storeId: string, memberId: string) =>
  api.delete(`/stores/${storeId}/members/${memberId}`);

export const updateMemberRole = (storeId: string, memberId: string, role: StoreRole) =>
  api.patch(`/stores/${storeId}/members/${memberId}`, { role });

export const leaveStore = (storeId: string) =>
  api.delete(`/stores/${storeId}/members/me`);

export const transferOwnership = (storeId: string, userId: string) =>
  api.post<{ ownerId: string }>(`/stores/${storeId}/transfer-ownership`, { userId });

export const getTeamInvites = (storeId: string) =>
  api.get<TeamInvitesResponse>(`/stores/${storeId}/invites`);

export const inviteMember = (storeId: string, payload: InviteMemberPayload) =>
  api.post<TeamInvite>(`/stores/${storeId}/invites`, payload);

export const revokeInvite = (storeId: string, inviteId: string) =>
  api.delete(`/stores/${storeId}/invites/${inviteId}`);

export const renewInvite = (storeId: string, inviteId: string) =>
  api.post<TeamInvite>(`/stores/${storeId}/invites/${inviteId}/renew`);

/* Invitations received by the signed-in user */

export const getMyInvitations = () =>
  api.get<ReceivedInvitation[]>("/invitations");

export const getInvitation = (inviteId: string) =>
  api.get<ReceivedInvitation>(`/invitations/${inviteId}`);

export const acceptInvitation = (inviteId: string) =>
  api.post(`/invitations/${inviteId}/accept`);

export const declineInvitation = (inviteId: string) =>
  api.post(`/invitations/${inviteId}/reject`);
