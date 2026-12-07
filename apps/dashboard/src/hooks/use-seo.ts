import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getStoreSeo, updateStoreSeo } from "@/services/seo.service";
import type { ApiError } from "@ordexe/shared/lib/https";
import type { StoreSeo, UpdateStoreSeo } from "@/types/seo";

export const seoKey = (storePublicId: string) => ["seo", storePublicId] as const;

export function useStoreSeo(storePublicId: string) {
  return useQuery<StoreSeo, ApiError>({
    queryKey: seoKey(storePublicId),
    queryFn: () => getStoreSeo(storePublicId),
    enabled: Boolean(storePublicId),
  });
}

export function useUpdateStoreSeo(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation<StoreSeo, ApiError, UpdateStoreSeo>({
    mutationFn: (payload) => updateStoreSeo(storePublicId, payload),
    onSuccess: (saved) => queryClient.setQueryData(seoKey(storePublicId), saved),
  });
}
