import * as z from "zod";
import { storeSlugSchema } from "@ordexe/shared/schemas/store-slug.schema";

export type Currency = string;

export const settingsSchema = z.object({
  name: z.string().min(1, "Store name is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  slug: storeSlugSchema,
  category: z.string().optional(),
  currency: z.string().optional(),
  timezone: z.string().optional(),
  meta: z
    .object({
      country: z.string().nullable().optional(),
      city: z.string().nullable().optional(),
      communities: z
        .object({
          whatsapp: z.string().optional(),
          telegram: z.string().optional(),
          instagram: z.string().optional(),
          facebook: z.string().optional(),
        })
        .optional(),
      disableCheckout: z.boolean().optional(),
      disableStore: z.boolean().optional(),
    })
    .optional(),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;
