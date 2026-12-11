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
  /** False when the plan removes "Ordexe" from the page titles and the home description. */
  showSeoBranding?: boolean;
  /** The home page title and description the store set (null: use its name and description). */
  seoTitle?: string | null;
  seoDescription?: string | null;
  /** False: every page tells search engines not to index it. */
  allowIndexing?: boolean;
  /** Ownership meta tags the store added (Google Search Console...), already checked by the API. */
  customMeta?: { name: string; content: string }[];
  /**
   * The image every page's links share: the store's own sharing image (on a
   * plan that removes the SEO branding), else the SEO placeholder the API made
   * from its name (null before it is made: use the plain Ordexe image). The
   * favicon is separate (null: use the logo).
   */
  seoImage?: string | null;
  favicon?: string | null;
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

/** A line of the shopper's bag, as the API names it. */
export interface BagLine {
  productId: string;
  variantId?: string;
}

/** What a discount takes off the bag. */
export interface QuoteDiscount {
  /** Null for an automatic discount. */
  code: string | null;
  title: string;
  amount: number;
  isFreeDelivery: boolean;
}

/**
 * Server quote for the bag: the catalog's prices and the discount (the
 * code's if one was sent, else the best automatic one; null when none
 * applies). `message` says why a code can't be used, or what is wrong with a
 * line (a minimum, a missing option).
 */
export interface CartQuote {
  subtotal: number;
  discount: QuoteDiscount | null;
  message?: string;
  /**
   * Every line of the bag the store can't sell any more (gone, hidden, sold
   * out, a variant switched off). While there are any, nothing is priced.
   */
  unavailable: BagLine[];
}

export interface CheckoutOrderResponse {
  order: PublicOrder;
  whatsappUrl: string;
}
