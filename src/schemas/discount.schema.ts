import * as z from "zod";

export const discountFormSchema = z.object({
  type: z.enum(["DISCOUNT_CODE", "ORDER_VALUE", "FREE_DELIVERY"]),
  title: z.string().min(1, "Title is required"),
  code: z.string().optional(),
  isActive: z.boolean().default(true),
  valueType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]).optional(),
  value: z.coerce.number().min(0).optional(),
  minimumRequirement: z
    .enum(["NONE", "MIN_PURCHASE_AMOUNT", "MIN_TOTAL_ITEMS"])
    .default("NONE"),
  minimumPurchaseAmount: z.coerce.number().min(0).optional(),
  minimumTotalItems: z.coerce.number().int().min(0).optional(),
  appliesTo: z
    .enum(["ORDERS", "SPECIFIC_PRODUCTS", "SPECIFIC_CATEGORIES"])
    .default("ORDERS"),
  productIds: z.array(z.string()).default([]),
  categoryIds: z.array(z.string()).default([]),
  limitTotalUses: z.boolean().default(false),
  maxTotalUses: z.coerce.number().int().min(0).optional(),
  limitPerCustomer: z.boolean().default(false),
  maxUsesPerCustomer: z.coerce.number().int().min(0).optional(),
  startDate: z.string().min(1, "Start date is required"),
  hasEndDate: z.boolean().default(false),
  endDate: z.string().optional(),
});

export type DiscountFormValues = z.infer<typeof discountFormSchema>;
