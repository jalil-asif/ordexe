import { api } from "@ordexe/shared/lib/https";
import type { DashboardData, DashboardRange } from "@/types/dashboard";

export const getDashboard = (storePublicId: string, days: DashboardRange) =>
  api.get<DashboardData>(`/stores/${storePublicId}/dashboard?days=${days}`);
