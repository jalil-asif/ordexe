export interface User {
  id: string;
  userId: string;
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

export interface UpdateUserPayload {
  name?: string;
  phone?: string | null;
  avatarUrl?: string | null;
}
