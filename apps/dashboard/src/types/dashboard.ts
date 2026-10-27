import type { OrderStatus, PaymentStatus } from "@ordexe/shared/types/order";

export const DASHBOARD_RANGES = [7, 30, 90] as const;
export type DashboardRange = (typeof DASHBOARD_RANGES)[number];

export interface DashboardPeriod {
  revenue: number;
  orders: number;
  averageOrder: number;
  newCustomers: number;
}

/** GET /stores/:storeId/dashboard. Sales figures leave out cancelled,
 * refunded and draft orders; days are the store's local days. */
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
  awaitingPayment: { orders: number; amount: number };
  topProducts: {
    productId: string;
    productName: string;
    quantity: number;
    revenue: number;
  }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
  }[];
  catalog: { products: number; visible: number; soldOut: number };
  lowStock: {
    count: number;
    items: {
      productId: string;
      productName: string;
      variantName: string | null;
      stock: number;
    }[];
  };
  planOrders: { used: number; limit: number | null };
}
