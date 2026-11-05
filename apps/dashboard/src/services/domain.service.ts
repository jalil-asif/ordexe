import { api } from "@ordexe/shared/lib/https";
import type { StoreDomain } from "@/types/domain";

type DomainResponse = { domain: StoreDomain | null };

export const getStoreDomain = async (storePublicId: string) =>
  (await api.get<DomainResponse>(`/stores/${storePublicId}/domains`)).domain;

export const addStoreDomain = async (storePublicId: string, hostname: string) =>
  (await api.post<{ domain: StoreDomain }>(`/stores/${storePublicId}/domains`, { hostname }))
    .domain;

export const verifyStoreDomain = async (storePublicId: string, domainPublicId: string) =>
  (
    await api.post<{ domain: StoreDomain }>(
      `/stores/${storePublicId}/domains/${domainPublicId}/verify`,
    )
  ).domain;

export const removeStoreDomain = (storePublicId: string, domainPublicId: string) =>
  api.delete<void>(`/stores/${storePublicId}/domains/${domainPublicId}`);
