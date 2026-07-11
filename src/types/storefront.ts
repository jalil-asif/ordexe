import { ProductCategory } from "./product";

export type StorefrontSectionLayout = "LIST" | "GRID";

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

export interface StorefrontSection {
  id: string;
  storeId: string;
  categoryId: string;
  layout: StorefrontSectionLayout;
  featureProducts: boolean;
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
  profileImage?: string;
  bannerImage?: string;
  bannerText?: string;
  bannerLink?: string;
  description?: string;
  location?: string;
  phone?: string;
  currency?: string;
  showCategories?: boolean;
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
