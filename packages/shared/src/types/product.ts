import type { Tag } from "./tag";

export const PRODUCT_VISIBILITY = {
  VISIBLE: 'visible',
  HIDDEN: 'hidden',
  SOLD_OUT: 'sold-out',
} as const;

export type ProductVisibility =
  (typeof PRODUCT_VISIBILITY)[keyof typeof PRODUCT_VISIBILITY];

export const PRODUCT_TYPE = {
  PHYSICAL: "physical",
  DIGITAL: "digital",
  SUBSCRIPTION: "subscription",
  BOOKING: "booking",
  OTHERS: "others",
} as const;

export type ProductType = (typeof PRODUCT_TYPE)[keyof typeof PRODUCT_TYPE];

export interface ProductsQuery {
  search?: string;
  /** Category ids, comma-separated; "uncategorized" matches none. */
  categoryId?: string;
  visibility?: string;
  type?: string;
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
  stock: number;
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
  type: ProductType;
  sku?: string | null;
  weight?: number | null;
  price: number;
  originalPrice?: number | null;
  costPerItem?: number | null;
  displayAsEstimatedPrice: boolean;
  images: ProductImage[];
  links: ProductLink[];
  /** Detail only. */
  tags?: Tag[];
  isVisible: boolean;
  isSoldOut: boolean;
  scheduledLaunchAt?: string | null;
  trackQuantity: boolean;
  stock: number;
  dailyCapacity?: number | null;
  maxOrderQuantity?: number | null;
  minOrderQuantity?: number | null;
  sortOrder: number;
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}
