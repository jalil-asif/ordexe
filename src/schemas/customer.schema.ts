import { z } from "zod";
import { INVALID_PHONE_MESSAGE, isValidPhone } from "@/lib/phone";

export const customerFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z
    .string()
    .optional()
    .refine((value) => !value?.trim() || isValidPhone(value), INVALID_PHONE_MESSAGE),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
  isWholesale: z.boolean().optional(),
  storeCredit: z.coerce.number().min(0, "Store credit cannot be negative").optional(),
  notes: z.string().optional(),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;
