import * as z from "zod";
import { storeSlugSchema } from "@ordexe/shared/schemas/store-slug.schema";
import { phoneSchema } from "@ordexe/shared/schemas/phone.schema";

export const storeFormSchema = z.object({
  name: z.string().min(2, "Store name must be at least 2 characters"),
  phone: phoneSchema,
  slug: storeSlugSchema,
  brandColor: z.string().min(1, "Brand color is required"),
  city: z.string().min(1, "City is required"),
  countryCode: z.string().length(2, "Country is required"),
});

export type StoreFormValues = z.infer<typeof storeFormSchema>;
