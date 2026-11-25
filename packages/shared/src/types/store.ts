export interface StoreMeta {
  id?: number;
  publicId?: string;
  storeId?: number;
  country?: string | null;
  city?: string | null;
  currency?: string;
  communities?: Record<string, string> | null;
  disableCheckout?: boolean;
  disableStore?: boolean;
}

export interface Store {
  id: number;
  publicId: string;
  name: string;
  email?: string;
  phone: string;
  slug: string;
  brandColor: string;
  timezone?: string;
  logo?: string;
  storeLogo?: string;
  category: string;
  createdAt: string;
  updatedAt: string;
  meta?: StoreMeta;
  /** Active custom domain, if any (from the API). */
  primaryDomain?: string | null;
  /** Canonical public storefront URL, no trailing slash (from the API). */
  storefrontUrl?: string;
  /** Set while the store is scheduled for deletion: deleted on or after it. */
  deleteAt?: string | null;
}

export interface CreateStorePayload {
  name: string;
  phone: string;
  slug: string;
  brandColor: string;
  category: string;
  city: string;
  countryCode: string;
}

export interface UpdateStorePayload {
  name?: string;
  email?: string | null;
  phone?: string | null;
  slug?: string;
  brandColor?: string;
  category?: string;
  storeLogo?: string;
  profileImage?: string;
  /** Together: the API sets the time zone and country from them. */
  city?: string;
  countryCode?: string;

  meta?: StoreMeta;
}
