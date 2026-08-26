export interface UserStore {
  id: string;
  name: string;
  slug: string;
  storeLogo: string | null;
}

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
  stores: UserStore[];
}

export interface UpdateUserPayload {
  name?: string;
  phone?: string | null;
  avatarUrl?: string | null;
}
