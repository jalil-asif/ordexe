export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'DRAFT';

export type PaymentStatus =
  | 'UNPAID'
  | 'PAID'
  | 'PARTIALLY_PAID'
  | 'REFUNDED';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId?: string | null;
  productName: string;
  variantName?: string | null;
  productImage?: string | null;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  storeId: string;
  customerId?: string | null;
  customer?: any | null; // Can replace with Customer if needed
  orderNumber: string;
  customerName: string;
  customerPhone?: string | null;
  customerEmail?: string | null;
  customerCustomFields?: Record<string, unknown> | null;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  discountCode?: string | null;
  deliveryFee: number;
  deliveryOptionId?: string | null;
  deliveryOptionName?: string | null;
  deliveryOptionType?: string | null;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  note?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrdersQuery {
  search?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  page?: number;
  limit?: number;
}

export interface PaginatedOrdersResponse {
  data: Order[];
  total: number;
  page: number;
  limit: number;
}
