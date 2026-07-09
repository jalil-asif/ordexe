export type DiscountType = 'DISCOUNT_CODE' | 'ORDER_VALUE' | 'FREE_DELIVERY';

export type DiscountValueType = 'PERCENTAGE' | 'FIXED_AMOUNT';

export type DiscountAppliesTo = 'ORDERS' | 'SPECIFIC_PRODUCTS' | 'SPECIFIC_CATEGORIES';

export type DiscountMinRequirement = 'NONE' | 'MIN_PURCHASE_AMOUNT' | 'MIN_TOTAL_ITEMS';

export interface Discount {
  id: string;
  storeId: string;
  type: DiscountType;
  title: string;
  code?: string | null;
  isActive: boolean;
  valueType?: DiscountValueType | null;
  value?: number | null;
  appliesTo: DiscountAppliesTo;
  productIds: string[];
  categoryIds: string[];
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
  endDate?: string | null;
  hasEndDate: boolean;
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
  productIds?: string[];
  categoryIds?: string[];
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
  endDate?: string | null;
  hasEndDate?: boolean;
}

export type UpdateDiscountPayload = Partial<Omit<CreateDiscountPayload, 'type'>>;
