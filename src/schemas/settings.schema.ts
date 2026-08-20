import * as z from "zod";

export type Currency = string;

export const LANGUAGES = ["en", "bn"] as const;
export type Language = (typeof LANGUAGES)[number];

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
  currency: z.string().optional(),
  settings: z
    .object({
      country: z.string().nullable().optional(),
      city: z.string().nullable().optional(),
      timezone: z.string().nullable().optional(),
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
