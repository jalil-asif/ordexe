import type { Tag } from "./tag";

export interface Customer {
  id: number;
  publicId: string;
  storeId: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  referralCode: string;
  /** Detail only. */
  tags?: Tag[];
  isWholesale: boolean;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string | null;
  /** Detail only: the address of their newest order that had one. */
  deliveryAddress?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomersQuery {
  search?: string;
  isWholesale?: boolean;
  /** Tag publicIds, comma-separated. */
  tags?: string;
  page?: number;
  limit?: number;
}
