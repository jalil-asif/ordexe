import { api } from "@ordexe/shared/lib/https";
import type { StoreDomain } from "@/types/domain";

type DomainResponse = { domain: StoreDomain | null };

export const getStoreDomain = async (storeId: string) =>
  (await api.get<DomainResponse>(`/stores/${storeId}/domains`)).domain;

export const addStoreDomain = async (storeId: string, hostname: string) =>
  (await api.post<{ domain: StoreDomain }>(`/stores/${storeId}/domains`, { hostname }))
    .domain;

export const verifyStoreDomain = async (storeId: string, domainId: string) =>
  (
    await api.post<{ domain: StoreDomain }>(
      `/stores/${storeId}/domains/${domainId}/verify`,
    )
  ).domain;

export const removeStoreDomain = (storeId: string, domainId: string) =>
  api.delete<void>(`/stores/${storeId}/domains/${domainId}`);
