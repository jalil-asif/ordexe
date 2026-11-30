import * as z from "zod";
import { storeSlugSchema } from "@ordexe/shared/schemas/store-slug.schema";
import { optionalPhoneSchema } from "@ordexe/shared/schemas/phone.schema";

export type Currency = string;

export const settingsSchema = z.object({
  name: z.string().min(1, "Store name is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: optionalPhoneSchema,
  slug: storeSlugSchema,
  category: z.string().optional(),
  currency: z.string().optional(),
  city: z.string().optional(),
  // Set only when a city is picked; the API then sets the time zone and country.
  countryCode: z.string().optional(),
  meta: z
    .object({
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
