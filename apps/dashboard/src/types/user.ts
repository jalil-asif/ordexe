import type { SubscriptionFeatureConfig, SubscriptionFeatureKey } from "@/types/subscription";

/** A store's current plan, sent with the signed-in user so the dashboard can tell what it allows. */
export interface StorePlan {
  name: string;
  features: Partial<Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>>;
  /** When the paid plan ends (its cancellation, if one is pending); null on Basic. */
  endsAt: string | null;
}

export interface UserStore {
  id: number;
  publicId: string;
  name: string;
  slug: string;
  storeLogo: string | null;
  isOwner: boolean;
  /** Null only for a store without a plan yet; the API gives it Basic on first use. */
  plan: StorePlan | null;
  /** Paused by plan limits. */
  pausedAt: string | null;
  /** Will be paused then (the 7 days' grace). */
  pausesOn: string | null;
}

/** A store whose plan has fewer seats than its team: this user is paused there. */
export interface SuspendedStore {
  publicId: string;
  name: string;
  storeLogo: string | null;
}

export interface User {
  id: number;
  publicId: string;
  userId: number;
  name: string;
  email: string;
  avatar: string | null;
  googleId: string;
  avatarUrl: string | null;
  phone: string | null;
  status: string;
  createdAt: string;
  stores: UserStore[];
  suspendedStores: SuspendedStore[];
}

export interface UpdateUserPayload {
  name?: string;
  phone?: string | null;
  avatarUrl?: string | null;
}
