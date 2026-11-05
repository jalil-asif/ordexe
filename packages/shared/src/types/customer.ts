import type { Order } from "./order";

export interface Customer {
  id: number;
  publicId: string;
  storeId: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  referralCode: string;
  tags?: string[] | null;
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
