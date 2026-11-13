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

export const getMyMembership = (storePublicId: string) =>
  api.get<StoreMembership>(`/stores/${storePublicId}/members/me`);

export const getTeamMembers = (storePublicId: string) =>
  api.get<TeamMembersResponse>(`/stores/${storePublicId}/members`);

export const removeMember = (storePublicId: string, memberPublicId: string) =>
  api.delete(`/stores/${storePublicId}/members/${memberPublicId}`);

/** A member paused by plan limits, back while the plan has a staff account free. */
export const activateMember = (storePublicId: string, memberPublicId: string) =>
  api.post(`/stores/${storePublicId}/members/${memberPublicId}/activate`);

export const updateMemberRole = (storePublicId: string, memberPublicId: string, role: StoreRole) =>
  api.patch(`/stores/${storePublicId}/members/${memberPublicId}`, { role });

export const leaveStore = (storePublicId: string) =>
  api.delete(`/stores/${storePublicId}/members/me`);

export const getTeamInvites = (storePublicId: string) =>
  api.get<TeamInvitesResponse>(`/stores/${storePublicId}/invites`);

export const inviteMember = (storePublicId: string, payload: InviteMemberPayload) =>
  api.post<TeamInvite>(`/stores/${storePublicId}/invites`, payload);

export const revokeInvite = (storePublicId: string, invitePublicId: string) =>
  api.delete(`/stores/${storePublicId}/invites/${invitePublicId}`);

export const renewInvite = (storePublicId: string, invitePublicId: string) =>
  api.post<TeamInvite>(`/stores/${storePublicId}/invites/${invitePublicId}/renew`);

/* Invitations received by the signed-in user */

export const getMyInvitations = () =>
  api.get<ReceivedInvitation[]>("/invitations");

export const getInvitation = (invitePublicId: string) =>
  api.get<ReceivedInvitation>(`/invitations/${invitePublicId}`);

export const acceptInvitation = (invitePublicId: string) =>
  api.post(`/invitations/${invitePublicId}/accept`);

export const declineInvitation = (invitePublicId: string) =>
  api.post(`/invitations/${invitePublicId}/reject`);
