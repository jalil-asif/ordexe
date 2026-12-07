import type { Tag } from "./tag";

export const PRODUCT_VISIBILITY = {
  VISIBLE: 'visible',
  HIDDEN: 'hidden',
  SOLD_OUT: 'sold-out',
  LOW_STOCK: 'low-stock',
} as const;

/** Tracked stock at or below this is running low: the API's LOW_STOCK_THRESHOLD. */
export const LOW_STOCK_THRESHOLD = 5;

export type ProductVisibility =
  (typeof PRODUCT_VISIBILITY)[keyof typeof PRODUCT_VISIBILITY];

export interface ProductsQuery {
  search?: string;
  /** Category ids, comma-separated; "uncategorized" matches none. */
  categoryId?: string;
  visibility?: string;
  /** Tag publicIds, comma-separated. */
  tags?: string;
  /** "column:ASC" or "column:DESC". */
  sortBy?: string;
  page?: number;
  limit?: number;
}

export interface ProductImage {
  /** The file's id; set on saved images. */
  id?: number;
  url: string;
  alt?: string | null;
  /** The cover; without one, the first image is. */
  collectionIdentifier?: boolean | null;
}

/** What a price per unit counts: the API's ProductUnit. */
export const PRODUCT_UNITS = [
  "pcs",
  "qty",
  "pair",
  "dozen",
  "set",
  "pack",
  "box",
  "kg",
  "g",
  "l",
  "ml",
  "m",
  "cm",
  "ft",
  "person",
  "hour",
  "day",
] as const;
export type ProductUnit = (typeof PRODUCT_UNITS)[number];

export interface ProductLink {
  url: string;
  title?: string;
}

export interface ProductCategory {
  id: number;
  publicId: string;
  storeId: number;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  products?: Product[];
}

export interface ProductVariant {
  id: number;
  publicId: string;
  productId: number;
  name: string;
  price: number;
  originalPrice?: number | null;
  sku?: string;
  weight?: number | null;
  /** Null when not tracked. */
  stock: number | null;
  /** Its one image's URL. Detail only. */
  image?: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface Product {
  id: number;
  publicId: string;
  storeId: number;
  categories?: ProductCategory[];
  name: string;
  slug: string;
  description?: string | null;
  sku?: string | null;
  weight?: number | null;
  price: number;
  originalPrice?: number | null;
  /** The merchant's own cost, for reports; never sent to shoppers. */
  costPerItem?: number | null;
  /** Price per unit: the price buys `unitValue` of `unit`; both or null. */
  unitValue?: number | string | null;
  unit?: ProductUnit | null;
  images: ProductImage[];
  links: ProductLink[];
  /** Detail only. */
  tags?: Tag[];
  isVisible: boolean;
  isSoldOut: boolean;
  scheduledLaunchAt?: string | null;
  /** Null when not tracked. A product with variants keeps stock on them. */
  stock: number | null;
  dailyCapacity?: number | null;
  maxOrderQuantity?: number | null;
  minOrderQuantity?: number | null;
  sortOrder: number;
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}
