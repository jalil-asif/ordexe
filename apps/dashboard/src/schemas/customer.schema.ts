import { z } from "zod";
import { optionalPhoneSchema } from "@ordexe/shared/schemas/phone.schema";

export const customerFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: optionalPhoneSchema,
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
  isWholesale: z.boolean().optional(),
  notes: z.string().optional(),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;
