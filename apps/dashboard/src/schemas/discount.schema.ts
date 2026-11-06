import * as z from "zod";
import {
  DISCOUNT_TYPE,
  DISCOUNT_VALUE_TYPE,
  DISCOUNT_MIN_REQUIREMENT,
  DISCOUNT_APPLIES_TO,
} from "@/types/discount";

export const discountFormSchema = z.object({
  type: z.enum([
    DISCOUNT_TYPE.DISCOUNT_CODE,
    DISCOUNT_TYPE.ORDER_VALUE,
    DISCOUNT_TYPE.FREE_DELIVERY,
  ]),
  title: z.string().min(1, "Title is required"),
  code: z.string().optional(),
  isActive: z.boolean().default(true),
  valueType: z
    .enum([
      DISCOUNT_VALUE_TYPE.PERCENTAGE,
      DISCOUNT_VALUE_TYPE.FIXED_AMOUNT,
    ])
    .optional(),
  value: z.coerce.number().min(0).optional(),
  minimumRequirement: z
    .enum([
      DISCOUNT_MIN_REQUIREMENT.NONE,
      DISCOUNT_MIN_REQUIREMENT.MIN_PURCHASE_AMOUNT,
      DISCOUNT_MIN_REQUIREMENT.MIN_TOTAL_ITEMS,
    ])
    .default(DISCOUNT_MIN_REQUIREMENT.NONE),
  minimumPurchaseAmount: z.coerce.number().min(0).optional(),
  minimumTotalItems: z.coerce.number().int().min(0).optional(),
  appliesTo: z
    .enum([
      DISCOUNT_APPLIES_TO.ORDERS,
      DISCOUNT_APPLIES_TO.SPECIFIC_PRODUCTS,
      DISCOUNT_APPLIES_TO.SPECIFIC_CATEGORIES,
    ])
    .default(DISCOUNT_APPLIES_TO.ORDERS),
  productIds: z.array(z.number()).default([]),
  categoryIds: z.array(z.number()).default([]),
  limitTotalUses: z.boolean().default(false),
  maxTotalUses: z.coerce.number().int().min(0).optional(),
  limitPerCustomer: z.boolean().default(false),
  maxUsesPerCustomer: z.coerce.number().int().min(0).optional(),
  startDate: z.string().min(1, "Start date is required"),
  hasEndDate: z.boolean().default(false),
  endDate: z.string().optional(),
});

export type DiscountFormValues = z.infer<typeof discountFormSchema>;
