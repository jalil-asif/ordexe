import { api } from "@ordexe/shared/lib/https";
import type { StoreSeo, UpdateStoreSeo } from "@/types/seo";

export const getStoreSeo = (storePublicId: string) =>
  api.get<StoreSeo>(`/stores/${storePublicId}/seo`);

export const updateStoreSeo = (storePublicId: string, payload: UpdateStoreSeo) =>
  api.patch<StoreSeo>(`/stores/${storePublicId}/seo`, payload);
