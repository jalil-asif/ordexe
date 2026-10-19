import { z } from "zod";

const AMOUNT_REGEX = /^\d{1,8}(\.\d{1,2})?$/;

/** Mirrors `GrantPlanSchema` in the API. Dates are `yyyy-MM-dd` from a date input. */
export const grantPlanFormSchema = z.object({
  subscriptionPriceId: z.string().min(1, "Choose a plan"),
  cycleEndsAt: z
    .string()
    .refine((value) => !value || new Date(`${value}T23:59:59`) > new Date(), {
      message: "End date must be in the future",
    }),
  amount: z
    .string()
    .trim()
    .refine((value) => !value || AMOUNT_REGEX.test(value), {
      message: "Enter an amount like 1999 or 1999.50",
    }),
  reference: z.string().trim().max(64, "Keep the reference under 64 characters"),
  note: z
    .string()
    .trim()
    .min(3, "Add a short reason for the audit log")
    .max(500, "Keep the note under 500 characters"),
});

export type GrantPlanFormValues = z.infer<typeof grantPlanFormSchema>;
