import { ProductCategory } from "./product";
import { StoreSettings } from "./store";

export type StorefrontSectionLayout = "LIST" | "GRID";

export type DeliveryOptionType = "DELIVERY" | "PICKUP";

export interface DeliveryOption {
  id: string;
  storeId: string;
  name: string;
  type: DeliveryOptionType;
  price: number | string;
  instructions: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface StorefrontProductVariant {
  id: string;
  productId?: string;
  name: string;
  price?: number | string;
  sku?: string;
  isActive?: boolean;
  stock?: number;
}

export interface StorefrontProductImage {
  url: string;
  alt?: string;
}

export interface StorefrontProduct {
  id: string;
  storeId?: string;
  categoryId?: string;
  name: string;
  slug?: string;
  description?: string;
  price?: number | string;
  originalPrice?: number | string;
  images?: StorefrontProductImage[] | string[];
  variants?: StorefrontProductVariant[];
  isActive?: boolean;
  isVisible?: boolean;
  isSoldOut?: boolean;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
}

export type StorefrontSectionType =
  | "PRODUCT_CATEGORY"
  | "LINK"
  | "TEXT"
  | "IMAGE"
  | "VIDEO"
  | "COUNTDOWN"
  | "MAP";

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
  imageUrl: string;
  link?: string;
}

export interface VideoConfig {
  videoUrl: string;
}

export interface CountdownConfig {
  description?: string;
  targetDate: string; // ISO 8601 string
  imageUrl?: string;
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
  id: string;
  storeId: string;
  type?: StorefrontSectionType;
  title?: string | null;
  categoryId?: string | null;
  layout: StorefrontSectionLayout;
  config?: StorefrontSectionConfig;
  featureProducts?: boolean;
  isVisible?: boolean;
  sortOrder: number;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  products?: StorefrontProduct[];
}

export interface CheckoutFieldOptions {
  choices?: string[] | { label: string; value: string }[];
  [key: string]: unknown;
}

export interface CheckoutField {
  id: string;
  storeId: string;
  section: "CUSTOMER" | "ITEMS" | "DELIVERY" | "PAYMENT" | "CUSTOM";
  fieldKey?: string;
  label: string;
  fieldType: "TEXT" | "PHONE" | "EMAIL" | "TOGGLE" | "TEXTAREA" | "SELECT";
  placeholder: string | null;
  isEnabled: boolean;
  isRequired: boolean;
  isCustom?: boolean;
  sortOrder: number;
  options?: string[] | CheckoutFieldOptions | Record<string, unknown> | null;
}

export interface StoreAppearance {
  id: string;
  name: string;
  slug: string;
  brandColor?: string;
  backgroundColor?: string;
  storeLogo?: string;
  bannerImage?: string;
  bannerText?: string;
  bannerLink?: string;
  description?: string;
  location?: string;
  phone?: string;
  currency?: string;
  showCategories?: boolean;
  settings?: Partial<StoreSettings>; // Add settings to type (using any or partial StoreSettings since it's injected)
}

export interface StoreMenu {
  id: string;
  storeId: string;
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

export interface ValidateDiscountResponse {
  valid: boolean;
  message?: string;
  code?: string;
  title?: string;
  discountAmount?: number;
  valueType?: "PERCENTAGE" | "FIXED_AMOUNT";
  value?: number | string;
}

export interface CheckoutOrderResponse {
  order: {
    id: string;
    orderNumber?: string;
    totalAmount?: number | string;
    status?: string;
    createdAt?: string;
    [key: string]: unknown;
  };
  whatsappUrl: string;
}
