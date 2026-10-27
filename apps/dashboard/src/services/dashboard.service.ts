import { api } from "@ordexe/shared/lib/https";
import type { DashboardData, DashboardRange } from "@/types/dashboard";

export const getDashboard = (storeId: string, days: DashboardRange) =>
  api.get<DashboardData>(`/stores/${storeId}/dashboard?days=${days}`);
