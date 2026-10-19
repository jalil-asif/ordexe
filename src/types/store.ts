export interface StoreMeta {
  id?: string;
  storeId?: string;
  country?: string | null;
  city?: string | null;
  currency?: string;
  communities?: Record<string, string> | null;
  disableCheckout?: boolean;
  disableStore?: boolean;
  /** "How to pay" note shown at checkout and in the WhatsApp message. */
  paymentInstructions?: string | null;
}

export interface Store {
  id: string;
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

  meta?: StoreMeta;
}
