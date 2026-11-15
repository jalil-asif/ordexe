export const DISCOUNT_FILTER_STATUS = {
  ALL: 'all',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const;

export type DiscountFilterStatus =
  (typeof DISCOUNT_FILTER_STATUS)[keyof typeof DISCOUNT_FILTER_STATUS];

export const DISCOUNT_TYPE = {
  DISCOUNT_CODE: 'discount-code',
  ORDER_VALUE: 'order-value',
  FREE_DELIVERY: 'free-delivery',
} as const;

export type DiscountType = (typeof DISCOUNT_TYPE)[keyof typeof DISCOUNT_TYPE];

export const DISCOUNT_VALUE_TYPE = {
  PERCENTAGE: 'percentage',
  FIXED_AMOUNT: 'fixed-amount',
} as const;

export type DiscountValueType =
  (typeof DISCOUNT_VALUE_TYPE)[keyof typeof DISCOUNT_VALUE_TYPE];

export const DISCOUNT_APPLIES_TO = {
  ORDERS: 'orders',
  SPECIFIC_PRODUCTS: 'specific-products',
  SPECIFIC_CATEGORIES: 'specific-categories',
} as const;

export type DiscountAppliesTo =
  (typeof DISCOUNT_APPLIES_TO)[keyof typeof DISCOUNT_APPLIES_TO];

export const DISCOUNT_MIN_REQUIREMENT = {
  NONE: 'none',
  MIN_PURCHASE_AMOUNT: 'min-purchase-amount',
  MIN_TOTAL_ITEMS: 'min-total-items',
} as const;

export type DiscountMinRequirement =
  (typeof DISCOUNT_MIN_REQUIREMENT)[keyof typeof DISCOUNT_MIN_REQUIREMENT];

export interface Discount {
  id: number;
  publicId: string;
  storeId: number;
  type: DiscountType;
  title: string;
  code?: string | null;
  isActive: boolean;
  valueType?: DiscountValueType | null;
  value?: number | null;
  appliesTo: DiscountAppliesTo;
  productIds: number[];
  categoryIds: number[];
  minimumRequirement: DiscountMinRequirement;
  minimumPurchaseAmount?: number | null;
  minimumTotalItems?: number | null;
  limitTotalUses: boolean;
  maxTotalUses?: number | null;
  limitPerCustomer: boolean;
  maxUsesPerCustomer?: number | null;
  limitTotalAmount: boolean;
  maxTotalDiscountAmount?: number | null;
  currentUsageCount: number;
  startDate: string;
  /** null: the discount doesn't end. */
  endDate?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDiscountPayload {
  type: DiscountType;
  title: string;
  code?: string | null;
  isActive?: boolean;
  valueType?: DiscountValueType | null;
  value?: number | null;
  appliesTo?: DiscountAppliesTo;
  productIds?: number[];
  categoryIds?: number[];
  minimumRequirement?: DiscountMinRequirement;
  minimumPurchaseAmount?: number | null;
  minimumTotalItems?: number | null;
  limitTotalUses?: boolean;
  maxTotalUses?: number | null;
  limitPerCustomer?: boolean;
  maxUsesPerCustomer?: number | null;
  limitTotalAmount?: boolean;
  maxTotalDiscountAmount?: number | null;
  startDate: string;
  /** null: no end (on an update, removes the end). */
  endDate?: string | null;
}

export type UpdateDiscountPayload = Partial<Omit<CreateDiscountPayload, 'type'>>;

/** `status`: active = switched on, started and not ended yet. */
export interface DiscountsQuery {
  search?: string;
  status?: "active" | "inactive";
  type?: string;
  appliesTo?: string;
  page: number;
  limit: number;
}
