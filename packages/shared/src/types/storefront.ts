import type { PublicOrder } from "./order";
import { ProductCategory, ProductLink } from "./product";
import { StoreMeta } from "./store";

export const STOREFRONT_SECTION_LAYOUT = {
  LIST: "list",
  GRID: "grid",
} as const;

export type StorefrontSectionLayout =
  (typeof STOREFRONT_SECTION_LAYOUT)[keyof typeof STOREFRONT_SECTION_LAYOUT];

export const DELIVERY_OPTION_TYPE = {
  DELIVERY: "delivery",
  PICKUP: "pickup",
} as const;

export type DeliveryOptionType =
  (typeof DELIVERY_OPTION_TYPE)[keyof typeof DELIVERY_OPTION_TYPE];

export const CHECKOUT_FIELD_TYPE = {
  TEXT: "text",
  PHONE: "phone",
  EMAIL: "email",
  TOGGLE: "toggle",
  TEXTAREA: "textarea",
  SELECT: "select",
} as const;

export interface DeliveryOption {
  id: number;
  publicId: string;
  storeId: number;
  name: string;
  type: DeliveryOptionType;
  price: number | string;
  instructions: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
}

/**
 * Public variant view: no SKU or stock count (see the API's public mapper).
 * Only active variants are sent.
 */
export interface StorefrontProductVariant {
  id: number;
  publicId: string;
  name: string;
  price?: number | string;
  originalPrice?: number | string | null;
  isSoldOut?: boolean;
  /** Units left once few are (5 or fewer); null otherwise. */
  stockLeft?: number | null;
  /** Its image's URL; the gallery shows it after the product's images. */
  image?: string | null;
}

export interface StorefrontProductImage {
  url: string;
  alt?: string;
}

/** Public product view: no cost price, stock, SKU or order limits. */
export interface StorefrontProduct {
  id: number;
  publicId: string;
  name: string;
  slug?: string;
  description?: string;
  price?: number | string;
  originalPrice?: number | string;
  images?: StorefrontProductImage[] | string[];
  links?: ProductLink[];
  variants?: StorefrontProductVariant[];
  /** Price per unit: the price buys `unitValue` of `unit`; both or null. */
  unitValue?: number | null;
  unit?: string | null;
  /** True when the merchant marked it, or every variant is out of stock. */
  isSoldOut?: boolean;
  /** Units left once few are (5 or fewer); null otherwise, and always for a
   * product with variants (each tells its own). */
  stockLeft?: number | null;
  categories?: {
    id: number;
    publicId: string;
    name: string;
    slug: string;
  }[];
}

export const STOREFRONT_SECTION_TYPE = {
  PRODUCT_CATEGORY: "product-category",
  LINK: "link",
  TEXT: "text",
  IMAGE: "image",
  VIDEO: "video",
  COUNTDOWN: "countdown",
  MAP: "map",
} as const;

export type StorefrontSectionType =
  (typeof STOREFRONT_SECTION_TYPE)[keyof typeof STOREFRONT_SECTION_TYPE];

export interface ProductCategoryConfig {
  featureProducts?: boolean;
}

export interface LinkConfig {
  url: string;
}

export interface TextConfig {
  description: string;
}

export interface ImageConfig {
  link?: string;
}

export interface VideoConfig {
  videoUrl: string;
}

export interface CountdownConfig {
  description?: string;
  targetDate: string; // ISO 8601 string
}

export interface MapConfig {
  latitude: number;
  longitude: number;
  address?: string;
  zoom?: number;
}

export type StorefrontSectionConfig =
  | ProductCategoryConfig
  | LinkConfig
  | TextConfig
  | ImageConfig
  | VideoConfig
  | CountdownConfig
  | MapConfig
  | Record<string, unknown>;

export interface StorefrontSection {
  id: number;
  publicId: string;
  storeId: number;
  type?: StorefrontSectionType;
  title?: string | null;
  categoryId?: number | null;
  layout: StorefrontSectionLayout;
  config?: StorefrontSectionConfig;
  /** An image or countdown section's image URL. */
  image?: string | null;
  isVisible?: boolean;
  sortOrder: number;
  category?: {
    id: number;
    publicId: string;
    name: string;
    slug: string;
  };
  products?: StorefrontProduct[];
}

export interface CheckoutField {
  id: number;
  publicId: string;
  storeId: number;
  fieldKey?: string;
  label: string;
  fieldType: (typeof CHECKOUT_FIELD_TYPE)[keyof typeof CHECKOUT_FIELD_TYPE];
  placeholder: string | null;
  isEnabled: boolean;
  isRequired: boolean;
  isCustom?: boolean;
  sortOrder: number;
}

export interface StoreAppearance {
  id: number;
  publicId: string;
  name: string;
  slug: string;
  brandColor?: string;
  backgroundColor?: string;
  storeLogo?: string;
  bannerImage?: string;
  bannerText?: string;
  bannerLink?: string;
  description?: string;
  phone?: string;
  currency?: string;
  showCategories?: boolean;
  /** False when the store's plan removes the "Powered by Ordexe" line. */
  showPoweredBy?: boolean;
  /** False once the plan's orders for the month are used up. */
  acceptingOrders?: boolean;
  meta?: Partial<StoreMeta>; // Add settings to type (using any or partial StoreMeta since it's injected)
}

export interface StoreMenu {
  id: number;
  publicId: string;
  storeId: number;
  label?: string;
  name?: string;
  link: string | null;
  isSystem: boolean;
  sortOrder: number;
}

export interface PublicLandingData {
  store: StoreAppearance;
  menus: StoreMenu[];
  sections: StorefrontSection[];
  categories: ProductCategory[];
}

/**
 * Server quote for the cart: the given code, or (without one) the best
 * automatic discount. `message` explains why a code does not apply.
 */
export interface ValidateDiscountResponse {
  valid: boolean;
  automatic: boolean;
  code: string | null;
  title?: string;
  discountAmount: number;
  isFreeDelivery: boolean;
  subtotal: number;
  message?: string;
}

export interface CheckoutOrderResponse {
  order: PublicOrder;
  whatsappUrl: string;
}
