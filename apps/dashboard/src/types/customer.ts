import type { Order } from "./order";

export interface Customer {
  id: string;
  storeId: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  referralCode: string;
  tags?: string[] | null;
  storeCredit: number;
  isWholesale: boolean;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  orders?: Order[];
}

export interface CustomersQuery {
  search?: string;
  isWholesale?: boolean;
  page?: number;
  limit?: number;
}

export interface PaginatedCustomersResponse {
  data: Customer[];
  total: number;
  page: number;
  limit: number;
}
