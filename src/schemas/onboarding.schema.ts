import * as z from "zod";

export const storeFormSchema = z.object({
  name: z.string().min(2, "Store name must be at least 2 characters"),
  phone: z
    .string()
    .min(10, "Valid phone number is required (min 10 digits)")
    .regex(
      /^[0-9\s-]+$/,
      "Phone number can only contain digits, spaces, or hyphens",
    ),
  slug: z
    .string()
    .min(3, "Store link must be at least 3 characters")
    .max(30, "Store link cannot exceed 30 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Store link can only contain lowercase letters, numbers, or hyphens",
    ),
  brandColor: z.string().min(1, "Brand color is required"),
  city: z.string().min(1, "City is required"),
  countryCode: z.string().length(2, "Country is required"),
});

export type StoreFormValues = z.infer<typeof storeFormSchema>;
