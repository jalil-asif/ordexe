export interface Store {
  id: string;
  name: string;
  phone: string;
  slug: string;
  brandColor: string;
  logo?: string;
  storeLogo?: string;
  profileImage?: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStorePayload {
  name: string;
  phone: string;
  slug: string;
  brandColor: string;
  category: string;
}

export interface UpdateStorePayload {
  name?: string;
  phone?: string;
  slug?: string;
  brandColor?: string;
  category?: string;
  storeLogo?: string;
}
