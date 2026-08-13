export interface User {
  id: string;
  merchantId: string;
  name: string;
  email: string;
  avatar: string | null;
  googleId: string;
  avatarUrl: string | null;
  phone: string | null;
  status: string;
  createdAt: string;
}

export interface Merchant {
  id: string;
  name: string;
  email: string;
  googleId: string;
  avatarUrl: string | null;
  phone: string | null;
  status: string;
  createdAt: string;
}

export interface UpdateMerchantPayload {
  name?: string;
  phone?: string | null;
  avatarUrl?: string | null;
}
