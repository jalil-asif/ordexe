import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addStoreDomain,
  getStoreDomain,
  removeStoreDomain,
  verifyStoreDomain,
} from "@/services/domain.service";
import { storeQueryKey, storesQueryKey } from "@/hooks/use-stores";
import type { ApiError } from "@ordexe/shared/lib/https";
import { DOMAIN_STATUS, type StoreDomain } from "@/types/domain";

export const domainKeys = {
  store: (storePublicId: string) => ["domains", storePublicId] as const,
};

/** The store's custom domain; re-polls every 30s while DNS is pending. */
export function useStoreDomain(storePublicId: string) {
  return useQuery<StoreDomain | null, ApiError>({
    queryKey: domainKeys.store(storePublicId),
    queryFn: () => getStoreDomain(storePublicId),
    enabled: Boolean(storePublicId),
    refetchInterval: (query) =>
      query.state.data?.status === DOMAIN_STATUS.PENDING ? 30_000 : false,
  });
}

/** Keeps the domain cache and every place that shows the store URL in sync. */
function useDomainCacheUpdate(storePublicId: string) {
  const queryClient = useQueryClient();
  return (domain: StoreDomain | null) => {
    queryClient.setQueryData(domainKeys.store(storePublicId), domain);
    queryClient.invalidateQueries({ queryKey: storeQueryKey(storePublicId) });
    queryClient.invalidateQueries({ queryKey: storesQueryKey });
  };
}

export function useAddStoreDomain(storePublicId: string) {
  const update = useDomainCacheUpdate(storePublicId);
  return useMutation<StoreDomain, ApiError, string>({
    mutationFn: (hostname) => addStoreDomain(storePublicId, hostname),
    onSuccess: update,
  });
}

export function useVerifyStoreDomain(storePublicId: string) {
  const update = useDomainCacheUpdate(storePublicId);
  return useMutation<StoreDomain, ApiError, string>({
    mutationFn: (domainPublicId) => verifyStoreDomain(storePublicId, domainPublicId),
    onSuccess: update,
  });
}

export function useRemoveStoreDomain(storePublicId: string) {
  const update = useDomainCacheUpdate(storePublicId);
  return useMutation<void, ApiError, string>({
    mutationFn: (domainPublicId) => removeStoreDomain(storePublicId, domainPublicId),
    onSuccess: () => update(null),
  });
}
