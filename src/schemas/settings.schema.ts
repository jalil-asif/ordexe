import * as z from "zod";

export const CURRENCIES = ["BDT", "INR", "PKR", "USD", "GBP"] as const;
export type Currency = typeof CURRENCIES[number];

export const COUNTRIES = [
  "Bangladesh",
  "India",
  "Pakistan",
  "United States",
  "United Kingdom",
] as const;
export type Country = typeof COUNTRIES[number];

export const LANGUAGES = ["en", "bn"] as const;
export type Language = typeof LANGUAGES[number];

export const settingsSchema = z.object({
  name: z.string().min(1, "Store name is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  slug: z
    .string()
    .min(1, "Store link (slug) is required")
    .regex(
      /^[a-z0-9-]+$/,
      "Slug can only contain lowercase letters, numbers, and hyphens",
    ),
  category: z.string().optional(),
  currency: z.enum(CURRENCIES).optional(),
  settings: z
    .object({
      country: z.enum(COUNTRIES).nullable().optional(),
      language: z.enum(LANGUAGES).optional(),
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
