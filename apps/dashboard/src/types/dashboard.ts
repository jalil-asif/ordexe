import type { OrderStatus } from "@ordexe/shared/types/order";

export const DASHBOARD_RANGES = [7, 30, 90] as const;
export type DashboardRange = (typeof DASHBOARD_RANGES)[number];

export interface DashboardPeriod {
  revenue: number;
  orders: number;
  averageOrder: number;
  newCustomers: number;
}

/** GET /stores/:storeId/dashboard. Sales figures leave out cancelled orders;
 * only `planOrders.used` counts the plan's locked ones; days are the store's
 * local days. */
export interface DashboardData {
  days: number;
  timezone: string;
  currency: string;
  from: string;
  to: string;
  current: DashboardPeriod;
  previous: DashboardPeriod;
  itemsSold: number;
  daily: { date: string; revenue: number; orders: number }[];
  openOrders: Partial<Record<OrderStatus, number>>;
  topProducts: {
    productId: number;
    productName: string;
    quantity: number;
    revenue: number;
  }[];
  recentOrders: {
    id: number;
    publicId: string;
    orderNumber: string;
    customerName: string;
    total: number;
    status: OrderStatus;
    createdAt: string;
  }[];
  catalog: { products: number; visible: number; soldOut: number };
  lowStock: {
    count: number;
    items: {
      productId: number;
      productName: string;
      variantName: string | null;
      stock: number;
    }[];
  };
  /** Orders in the plan's current 30-day period, and when it renews. */
  /** `locked`: orders past the limit, in `used` but in no other figure. */
  planOrders: { used: number; limit: number | null; resetsAt: string | null; locked: number };
}
