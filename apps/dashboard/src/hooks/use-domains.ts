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
  store: (storeId: string) => ["domains", storeId] as const,
};

/** The store's custom domain; re-polls every 30s while DNS is pending. */
export function useStoreDomain(storeId: string) {
  return useQuery<StoreDomain | null, ApiError>({
    queryKey: domainKeys.store(storeId),
    queryFn: () => getStoreDomain(storeId),
    enabled: Boolean(storeId),
    refetchInterval: (query) =>
      query.state.data?.status === DOMAIN_STATUS.PENDING ? 30_000 : false,
  });
}

/** Keeps the domain cache and every place that shows the store URL in sync. */
function useDomainCacheUpdate(storeId: string) {
  const queryClient = useQueryClient();
  return (domain: StoreDomain | null) => {
    queryClient.setQueryData(domainKeys.store(storeId), domain);
    queryClient.invalidateQueries({ queryKey: storeQueryKey(storeId) });
    queryClient.invalidateQueries({ queryKey: storesQueryKey });
  };
}

export function useAddStoreDomain(storeId: string) {
  const update = useDomainCacheUpdate(storeId);
  return useMutation<StoreDomain, ApiError, string>({
    mutationFn: (hostname) => addStoreDomain(storeId, hostname),
    onSuccess: update,
  });
}

export function useVerifyStoreDomain(storeId: string) {
  const update = useDomainCacheUpdate(storeId);
  return useMutation<StoreDomain, ApiError, string>({
    mutationFn: (domainId) => verifyStoreDomain(storeId, domainId),
    onSuccess: update,
  });
}

export function useRemoveStoreDomain(storeId: string) {
  const update = useDomainCacheUpdate(storeId);
  return useMutation<void, ApiError, string>({
    mutationFn: (domainId) => removeStoreDomain(storeId, domainId),
    onSuccess: () => update(null),
  });
}
