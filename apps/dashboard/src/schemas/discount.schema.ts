import * as z from "zod";
import moment from "moment";
import {
  DISCOUNT_TYPE,
  DISCOUNT_VALUE_TYPE,
  DISCOUNT_MIN_REQUIREMENT,
  DISCOUNT_APPLIES_TO,
} from "@/types/discount";

const discountFields = z.object({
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
  /** Product and category publicIds. */
  productIds: z.array(z.string()).default([]),
  categoryIds: z.array(z.string()).default([]),
  // The limit switches; the API only gets the numbers (null for no limit).
  limitTotalUses: z.boolean().default(false),
  maxTotalUses: z.coerce.number().int().min(0).optional(),
  limitPerCustomer: z.boolean().default(false),
  maxUsesPerCustomer: z.coerce.number().int().min(0).optional(),
  startDate: z.string().min(1, "Start date is required"),
  // The "Set end date" switch; the API only gets endDate (null for no end).
  hasEndDate: z.boolean().default(false),
  endDate: z.string().optional(),
});

// What a switched-on option or a chosen minimum needs. An empty number box
// reads as 0.
export const discountFormSchema = discountFields.superRefine((values, ctx) => {
  const issue = (path: keyof DiscountFormFields, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });

  if (values.hasEndDate) {
    if (!values.endDate) {
      issue("endDate", "Pick an end date, or turn off the end date");
    } else if (!moment(values.endDate).isAfter(values.startDate)) {
      issue("endDate", "End date must be after the start date");
    }
  }
  if (values.limitTotalUses && !(Number(values.maxTotalUses) >= 1)) {
    issue("maxTotalUses", "Enter how many times it can be used, 1 or more");
  }
  if (values.limitPerCustomer && !(Number(values.maxUsesPerCustomer) >= 1)) {
    issue("maxUsesPerCustomer", "Enter how many times each customer can use it, 1 or more");
  }
  if (
    values.minimumRequirement === DISCOUNT_MIN_REQUIREMENT.MIN_PURCHASE_AMOUNT &&
    !(Number(values.minimumPurchaseAmount) > 0)
  ) {
    issue("minimumPurchaseAmount", "Enter the minimum purchase amount");
  }
  if (
    values.minimumRequirement === DISCOUNT_MIN_REQUIREMENT.MIN_TOTAL_ITEMS &&
    !(Number(values.minimumTotalItems) >= 1)
  ) {
    issue("minimumTotalItems", "Enter the minimum number of items, 1 or more");
  }
});

type DiscountFormFields = z.infer<typeof discountFields>;

export type DiscountFormValues = z.infer<typeof discountFormSchema>;
