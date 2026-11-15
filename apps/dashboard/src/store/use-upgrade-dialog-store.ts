import { create } from "zustand";

interface UpgradeRequest {
  title: string;
  message: string;
  /** Whose plan "See plans" opens. */
  storePublicId?: string;
}

interface UpgradeDialogStore {
  request: UpgradeRequest | null;
  open: (request: UpgradeRequest) => void;
  close: () => void;
}

/** The one upgrade dialog: a locked feature or a plan error from the API opens it. */
export const useUpgradeDialogStore = create<UpgradeDialogStore>()((set) => ({
  request: null,
  open: (request) => set({ request }),
  close: () => set({ request: null }),
}));
