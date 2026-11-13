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
  /** Paused by plan limits since then: storefront offline, dashboard read-only. */
  pausedAt: string | null;
  /** Will be paused then: 7 days after its owner's last plan with multiple stores ended. */
  pausesOn: string | null;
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
}

export interface UpdateUserPayload {
  name?: string;
  phone?: string | null;
  avatarUrl?: string | null;
}
