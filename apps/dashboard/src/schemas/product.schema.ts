import * as z from "zod";
import { PRODUCT_TYPE } from "@ordexe/shared/types/product";

export const productImageSchema = z.object({
  url: z.string().url("Must be a valid URL"),
  alt: z.string().nullable().optional(),
  /** The cover; without one, the first image is. */
  collectionIdentifier: z.boolean().nullable().optional(),
});

export const productLinkSchema = z.object({
  url: z.string().url("Must be a valid URL"),
  title: z.string().optional(),
});

export const productVariantSchema = z.object({
  /** A saved variant's publicId: the API keeps the variants that send one, creates the rest. */
  id: z.string().optional(),
  name: z.string().min(1, "Variant name is required"),
  price: z.coerce.number().min(0, "Price must be at least 0"),
  originalPrice: z.coerce.number().min(0).optional().nullable(),
  sku: z.string().optional().nullable(),
  weight: z.coerce.number().min(0).optional().nullable(),
  stock: z.coerce.number().int().min(0).default(0),
});

export const createProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  type: z
    .enum([
      PRODUCT_TYPE.PHYSICAL,
      PRODUCT_TYPE.DIGITAL,
      PRODUCT_TYPE.SUBSCRIPTION,
      PRODUCT_TYPE.BOOKING,
      PRODUCT_TYPE.OTHERS,
    ])
    .default(PRODUCT_TYPE.PHYSICAL),
  /** Category publicIds. */
  categoryIds: z.array(z.string()).optional(),
  sku: z.string().optional(),
  weight: z.coerce.number().min(0).optional(),

  // Pricing
  price: z.coerce.number().min(0, "Price must be at least 0"),
  originalPrice: z.coerce.number().min(0).optional(),
  costPerItem: z.coerce.number().min(0).optional(),
  displayAsEstimatedPrice: z.boolean().default(false),

  // Media
  images: z.array(productImageSchema).default([]),
  links: z.array(productLinkSchema).default([]),
  tags: z.array(z.string()).default([]),

  // Availability
  isVisible: z.boolean().default(true),
  isSoldOut: z.boolean().default(false),
  // null clears a saved value.
  scheduledLaunchAt: z.string().optional().nullable(),

  // Inventory
  trackQuantity: z.boolean().default(false),
  stock: z.coerce.number().int().min(0).optional(),
  dailyCapacity: z.coerce.number().int().min(1).optional().nullable(),
  maxOrderQuantity: z.coerce.number().int().min(1).optional().nullable(),
  // The storefront takes at most 20 of an item per order (the API's limit).
  minOrderQuantity: z.coerce.number().int().min(1).max(20, "Can be at most 20").optional().nullable(),

  // Ordering & Variants
  sortOrder: z.coerce.number().int().default(0),
  variants: z.array(productVariantSchema).default([]),
});

export type CreateProductFormValues = z.infer<typeof createProductSchema>;
