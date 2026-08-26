import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyMembership,
  getTeamMembers,
  removeMember,
  getTeamInvites,
  inviteMember,
  revokeInvite,
  resendInvite,
} from "@/services/team.service";
import type { InviteMemberPayload } from "@/types/team";

export const teamKeys = {
  all: (storeId: string) => ["team", storeId] as const,
  me: (storeId: string) => ["team", storeId, "me"] as const,
  members: (storeId: string) => ["team", storeId, "members"] as const,
  invites: (storeId: string) => ["team", storeId, "invites"] as const,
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

export function useResendInvite(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => resendInvite(storeId, inviteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.invites(storeId) });
    },
  });
}
