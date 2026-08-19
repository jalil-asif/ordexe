export interface StoreSettings {
  id?: string;
  storeId?: string;
  country?: string | null;
  city?: string | null;
  timezone?: string | null;
  currency?: string;
  language?: string;
  communities?: Record<string, string> | null;
  disableCheckout?: boolean;
  disableStore?: boolean;
}

export interface Store {
  id: string;
  name: string;
  email?: string;
  phone: string;
  slug: string;
  brandColor: string;
  logo?: string;
  storeLogo?: string;
  category: string;
  createdAt: string;
  updatedAt: string;
  settings?: StoreSettings;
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

  settings?: StoreSettings;
}
