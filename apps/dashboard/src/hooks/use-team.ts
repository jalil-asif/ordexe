import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyMembership,
  getTeamMembers,
  removeMember,
  updateMemberRole,
  leaveStore,
  transferOwnership,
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
import type { ApiError } from "@ordexe/shared/lib/https";
import type { InviteMemberPayload, StoreRole } from "@/types/team";

export const teamKeys = {
  all: (storeId: string) => ["team", storeId] as const,
  me: (storeId: string) => ["team", storeId, "me"] as const,
  members: (storeId: string) => ["team", storeId, "members"] as const,
  invites: (storeId: string) => ["team", storeId, "invites"] as const,
};

export const receivedInvitationKeys = {
  all: ["invitations"] as const,
  detail: (inviteId: string) => ["invitations", inviteId] as const,
};

/**
 * Cached per-store membership for the current user. Fetched once and reused
 * across the app — the backend remains the real-time enforcer on every request.
 */
export function useStoreMemberRole(storeId: string) {
  return useQuery({
    queryKey: teamKeys.me(storeId),
    queryFn: () => getMyMembership(storeId),
    enabled: Boolean(storeId),
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: Infinity,
  });
}

export function useTeamMembers(storeId: string) {
  return useQuery({
    queryKey: teamKeys.members(storeId),
    queryFn: () => getTeamMembers(storeId),
    enabled: Boolean(storeId),
  });
}

export function useTeamInvites(storeId: string) {
  return useQuery({
    queryKey: teamKeys.invites(storeId),
    queryFn: () => getTeamInvites(storeId),
    enabled: Boolean(storeId),
  });
}

export function useRemoveMember(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => removeMember(storeId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.members(storeId) });
      queryClient.invalidateQueries({ queryKey: teamKeys.me(storeId) });
    },
  });
}

export function useUpdateMemberRole(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, { memberId: string; role: StoreRole }>({
    mutationFn: ({ memberId, role }) => updateMemberRole(storeId, memberId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.members(storeId) });
    },
  });
}

export function useTransferOwnership(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, string>({
    mutationFn: (userId) => transferOwnership(storeId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.all(storeId) });
      queryClient.invalidateQueries({ queryKey: storesQueryKey });
    },
  });
}

export function useLeaveStore(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, void>({
    mutationFn: () => leaveStore(storeId),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: teamKeys.all(storeId) });
      await Promise.all([
        queryClient.refetchQueries({ queryKey: authQueryKey }),
        queryClient.invalidateQueries({ queryKey: storesQueryKey }),
      ]);
    },
  });
}

export function useInviteMember(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: InviteMemberPayload) => inviteMember(storeId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.invites(storeId) });
    },
  });
}

export function useRevokeInvite(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => revokeInvite(storeId, inviteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.invites(storeId) });
    },
  });
}

export function useRenewInvite(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => renewInvite(storeId, inviteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.invites(storeId) });
    },
  });
}

/** Builds the link an invitee opens to accept (shared manually for now). */
export function getInvitationUrl(inviteId: string): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/invitations/${inviteId}`;
}

/* Invitations received by the signed-in user */

export function useMyInvitations() {
  return useQuery({
    queryKey: receivedInvitationKeys.all,
    queryFn: getMyInvitations,
    staleTime: 60 * 1000,
  });
}

export function useInvitation(inviteId: string) {
  return useQuery<Awaited<ReturnType<typeof getInvitation>>, ApiError>({
    queryKey: receivedInvitationKeys.detail(inviteId),
    queryFn: () => getInvitation(inviteId),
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
