import { api } from "@ordexe/shared/lib/https";
import type {
  GrantPlanPayload,
  Paginated,
  PlatformStore,
  PlatformStoresQuery,
} from "@/types/billing";

export const getPlatformStores = (query: PlatformStoresQuery = {}) => {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  const qs = params.toString();
  return api.get<Paginated<PlatformStore>>(`/platform/stores${qs ? `?${qs}` : ""}`);
};

export const grantStorePlan = (storeId: string, payload: GrantPlanPayload) =>
  api.post<{ store: PlatformStore; kind: "new" | "renewal" | "switch" }>(
    `/platform/stores/${storeId}/subscription`,
    payload,
  );
