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

/** How shoppers pay: cash on delivery is the only way for now. */
export const CASH_ON_DELIVERY_LABEL = "Cash on delivery";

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

export interface OrderItem {
  id: number;
  publicId: string;
  orderId: number;
  productId: number;
  variantId?: number | null;
  /** The dashboard's order page only: what its edit form sends back. */
  productPublicId?: string | null;
  variantPublicId?: string | null;
  productName: string;
  variantName?: string | null;
  productImage?: string | null;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: number;
  publicId: string;
  storeId: number;
  customerId?: number | null;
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
  deliveryOptionId?: number | null;
  /** The dashboard's order page only. */
  deliveryOptionPublicId?: string | null;
  deliveryOptionName?: string | null;
  deliveryOptionType?: string | null;
  total: number;
  status: OrderStatus;
  note?: string | null;
  createdAt: string;
  updatedAt: string;
  /** Dashboard only: the text the storefront sends on WhatsApp. */
  whatsappMessage?: string;
}

/**
 * An order as the storefront sees it (GET /s/:slug/orders/:id and checkout).
 * Anyone with the link can open it, so it has no contact details.
 */
export interface PublicOrder {
  id: number;
  publicId: string;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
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
  };
  /** GET only: sends the order to the store on WhatsApp; '' without a phone. */
  whatsappUrl?: string;
}

export interface OrdersQuery {
  search?: string;
  status?: OrderStatus;
  /** A customer's publicId. */
  customer?: string;
  page?: number;
  limit?: number;
}

/** Product and variant by publicId; `itemId` keeps a line of the order being edited. */
export interface OrderPayloadItem {
  productId: string;
  variantId?: string;
  quantity: number;
  itemId?: string;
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
  customerCustomFields?: Record<string, unknown> | null;
  items: OrderPayloadItem[];
}

export interface OrderSummaryQuery {
  dateFrom?: string;
  dateTo?: string;
  statuses?: OrderStatus[];
}

export interface OrderSummaryItemQuantity {
  productName: string;
  variantName: string | null;
  sku: string | null;
  totalQuantity: number;
}

export interface OrderSummaryOrder {
  id: number;
  publicId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string | null;
  deliveryOptionName: string | null;
  total: number;
  status: OrderStatus;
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
