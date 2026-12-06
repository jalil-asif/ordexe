import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyMembership,
  getTeamMembers,
  removeMember,
  activateMember,
  updateMemberRole,
  leaveStore,
  getTeamInvites,
  inviteMember,
  revokeInvite,
  renewInvite,
  getMyInvitations,
  getInvitation,
  acceptInvitation,
  declineInvitation,
} from "@/services/team.service";
import { authQueryKey } from "@/hooks/use-auth";
import { storesQueryKey } from "@/hooks/use-stores";
import { useFeatureLimit } from "@/hooks/use-billing";
import type { ApiError } from "@ordexe/shared/lib/https";
import { useCan } from "@/hooks/use-permissions";
import type { InviteMemberPayload, StoreRole } from "@/types/team";
import { Permission } from "@/lib/permissions";

export const teamKeys = {
  all: (storePublicId: string) => ["team", storePublicId] as const,
  me: (storePublicId: string) => ["team", storePublicId, "me"] as const,
  members: (storePublicId: string) => ["team", storePublicId, "members"] as const,
  invites: (storePublicId: string) => ["team", storePublicId, "invites"] as const,
};

export const receivedInvitationKeys = {
  all: ["invitations"] as const,
  detail: (invitePublicId: string) => ["invitations", invitePublicId] as const,
};

/**
 * Cached per-store membership for the current user. Fetched once and reused
 * across the app — the backend remains the real-time enforcer on every request.
 * A refused request asks again (`handleForbidden`), which covers permissions taken
 * away; a permission given to a member while a tab is open is picked up when the
 * tab regains focus (once it is stale: no request more often than every 5 minutes).
 */
export function useStoreMemberRole(storePublicId: string) {
  return useQuery({
    queryKey: teamKeys.me(storePublicId),
    queryFn: () => getMyMembership(storePublicId),
    enabled: Boolean(storePublicId),
    staleTime: 5 * 60 * 1000,
    gcTime: Infinity,
    // The app turns this off for every query; this one is what the whole menu hangs on.
    refetchOnWindowFocus: true,
  });
}

export function useTeamMembers(storePublicId: string) {
  return useQuery({
    queryKey: teamKeys.members(storePublicId),
    queryFn: () => getTeamMembers(storePublicId),
    enabled: Boolean(storePublicId),
  });
}

/** The API refuses the invitations to anyone without invites.read, so they are not asked for. */
export function useTeamInvites(storePublicId: string) {
  const canList = useCan(Permission.INVITES_READ);
  return useQuery({
    queryKey: teamKeys.invites(storePublicId),
    queryFn: () => getTeamInvites(storePublicId),
    enabled: Boolean(storePublicId) && canList,
  });
}

/**
 * Whether every staff seat is taken, counted as the API counts them: the owner,
 * the other active members and the invites that haven't expired, against the
 * plan's limit (none = unlimited). A limit of 1 is the owner alone.
 */
export function useStaffSeats(storePublicId: string) {
  const { data: members } = useTeamMembers(storePublicId);
  const { data: invites } = useTeamInvites(storePublicId);
  const limit = useFeatureLimit(storePublicId, "max-staff-accounts");
  const used =
    1 + // the owner always has a seat, even before the lists load
    (members?.data ?? []).filter((member) => !member.isOwner && member.status === "active").length +
    (invites?.data ?? []).filter((invite) => !invite.isExpired).length;
  return { full: typeof limit === "number" && used >= limit };
}

export function useRemoveMember(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberPublicId: string) => removeMember(storePublicId, memberPublicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.members(storePublicId) });
      queryClient.invalidateQueries({ queryKey: teamKeys.me(storePublicId) });
    },
  });
}

export function useActivateMember(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, string>({
    mutationFn: (memberPublicId) => activateMember(storePublicId, memberPublicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.members(storePublicId) });
    },
  });
}

export function useUpdateMemberRole(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, { memberPublicId: string; role: StoreRole }>({
    mutationFn: ({ memberPublicId, role }) => updateMemberRole(storePublicId, memberPublicId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.members(storePublicId) });
    },
  });
}

export function useLeaveStore(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, void>({
    mutationFn: () => leaveStore(storePublicId),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: teamKeys.all(storePublicId) });
      await Promise.all([
        queryClient.refetchQueries({ queryKey: authQueryKey }),
        queryClient.invalidateQueries({ queryKey: storesQueryKey }),
      ]);
    },
  });
}

export function useInviteMember(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: InviteMemberPayload) => inviteMember(storePublicId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.invites(storePublicId) });
    },
  });
}

export function useRevokeInvite(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitePublicId: string) => revokeInvite(storePublicId, invitePublicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.invites(storePublicId) });
    },
  });
}

export function useRenewInvite(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitePublicId: string) => renewInvite(storePublicId, invitePublicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.invites(storePublicId) });
    },
  });
}

/** Builds the link an invitee opens to accept (shared manually for now). */
export function getInvitationUrl(invitePublicId: string): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/invitations/${invitePublicId}`;
}

/* Invitations received by the signed-in user */

export function useMyInvitations() {
  return useQuery({
    queryKey: receivedInvitationKeys.all,
    queryFn: getMyInvitations,
    staleTime: 60 * 1000,
  });
}

export function useInvitation(invitePublicId: string) {
  return useQuery<Awaited<ReturnType<typeof getInvitation>>, ApiError>({
    queryKey: receivedInvitationKeys.detail(invitePublicId),
    queryFn: () => getInvitation(invitePublicId),
    retry: false,
  });
}

export function useAcceptInvitation() {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, string>({
    mutationFn: acceptInvitation,
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: receivedInvitationKeys.all });
      // Wait for the new store to appear so guards don't bounce to onboarding.
      await Promise.all([
        queryClient.refetchQueries({ queryKey: authQueryKey }),
        queryClient.invalidateQueries({ queryKey: storesQueryKey }),
      ]);
    },
  });
}

export function useDeclineInvitation() {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, string>({
    mutationFn: declineInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: receivedInvitationKeys.all });
    },
  });
}
