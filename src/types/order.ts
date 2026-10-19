import { Customer } from './customer';
import { Store } from './store';

export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
  DRAFT: 'draft',
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const PAYMENT_STATUS = {
  UNPAID: 'unpaid',
  PAID: 'paid',
  PARTIALLY_PAID: 'partially-paid',
  REFUNDED: 'refunded',
} as const;

/** How the shopper pays; cash on delivery is the only method for now. */
export const PAYMENT_METHODS = ["cash-on-delivery"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const DEFAULT_PAYMENT_METHOD: PaymentMethod = "cash-on-delivery";
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  "cash-on-delivery": "Cash on delivery",
};

export type PaymentStatus =
  (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

export const ORDER_STATUS_COLORS: Record<OrderStatus, "default" | "secondary" | "destructive" | "warning" | "success" | "outline"> = {
  [ORDER_STATUS.PENDING]: 'secondary',
  [ORDER_STATUS.CONFIRMED]: 'default',
  [ORDER_STATUS.PROCESSING]: 'warning',
  [ORDER_STATUS.SHIPPED]: 'default',
  [ORDER_STATUS.DELIVERED]: 'success',
  [ORDER_STATUS.COMPLETED]: 'success',
  [ORDER_STATUS.CANCELLED]: 'destructive',
  [ORDER_STATUS.REFUNDED]: 'destructive',
  [ORDER_STATUS.DRAFT]: 'outline',
};

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, "default" | "secondary" | "destructive" | "warning" | "success" | "outline"> = {
  [PAYMENT_STATUS.UNPAID]: 'destructive',
  [PAYMENT_STATUS.PAID]: 'success',
  [PAYMENT_STATUS.PARTIALLY_PAID]: 'warning',
  [PAYMENT_STATUS.REFUNDED]: 'secondary',
};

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
  customer?: Customer | null; // Can replace with Customer if needed
  store?: Store | null;
  orderNumber: string;
  customerName: string;
  customerPhone?: string | null;
  customerEmail?: string | null;
  customerAddress?: string | null;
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
  paymentMethod?: PaymentMethod;
  note?: string | null;
  createdAt: string;
  updatedAt: string;
  /** Dashboard only: the text the storefront sends on WhatsApp. */
  whatsappMessage?: string;
}

/** An order as the storefront sees it (GET /s/:slug/orders/:id and checkout). */
export interface PublicOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerPhone: string | null;
  customerAddress: string | null;
  items: Pick<
    OrderItem,
    | "id"
    | "productName"
    | "variantName"
    | "productImage"
    | "unitPrice"
    | "quantity"
    | "totalPrice"
  >[];
  subtotal: number;
  discountAmount: number;
  discountCode: string | null;
  deliveryFee: number;
  deliveryOptionName: string | null;
  total: number;
  createdAt: string;
  store: {
    name: string;
    slug: string;
    storeLogo: string | null;
    phone: string | null;
    currency: string | null;
    paymentInstructions: string | null;
  };
  /** GET only: sends the order to the store on WhatsApp; '' without a phone. */
  whatsappUrl?: string;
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

export interface OrderPayloadItem {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface AdminOrderPayload {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  deliveryOptionId?: string;
  discountCode?: string;
  note?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  customerCustomFields?: Record<string, unknown> | null;
  items: OrderPayloadItem[];
}

export interface OrderSummaryQuery {
  dateFrom?: string;
  dateTo?: string;
  statuses?: OrderStatus[];
  paymentStatuses?: PaymentStatus[];
}

export interface OrderSummaryItemQuantity {
  productName: string;
  variantName: string | null;
  sku: string | null;
  totalQuantity: number;
}

export interface OrderSummaryOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string | null;
  deliveryOptionName: string | null;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface OrderSummaryTotals {
  orderCount: number;
  totalItems: number;
  totalAmount: number;
  totalDeliveryFee: number;
}

export interface OrderSummaryResponse {
  itemQuantities: OrderSummaryItemQuantity[];
  orders: OrderSummaryOrder[];
  totals: OrderSummaryTotals;
}
