import { create } from "zustand";
import type { SubscriptionFeatureKey } from "@/types/subscription";

/**
 * Why the upgrade dialog opens. Give the `feature` and the dialog says what it
 * does and which plan has more of it; `title` and `message` replace its words
 * (a locked order, a paused member) or stand alone when the API gave only text.
 */
export interface UpgradeReason {
  feature?: SubscriptionFeatureKey;
  title?: string;
  message?: string;
  /** A counted limit that is used up. */
  usage?: { used: number; limit: number };
  /** The store's own plan is ending: any paid plan may be chosen, the cheaper ones too. */
  anyPlan?: boolean;
}

interface UpgradeRequest extends UpgradeReason {
  /** Whose plan the dialog's Choose buttons change. */
  storePublicId?: string;
}

interface UpgradeDialogStore {
  /** The last one asked for: kept while the dialog fades out. */
  request: UpgradeRequest | null;
  isOpen: boolean;
  open: (request: UpgradeRequest) => void;
  close: () => void;
}

/** The one upgrade dialog: a locked feature or a plan error from the API opens it. */
export const useUpgradeDialogStore = create<UpgradeDialogStore>()((set) => ({
  request: null,
  isOpen: false,
  open: (request) => set({ request, isOpen: true }),
  close: () => set({ isOpen: false }),
}));
