import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface OnboardingStore {
  category: string;
  setCategory: (category: string) => void;
  reset: () => void;
}

/**
 * Minimal onboarding store — holds only cross-page state (category)
 * that must survive navigation between wizard steps.
 *
 * Form fields (name, phone, slug, brandColor) are owned by React Hook Form.
 * Persisted to sessionStorage so a page reload doesn't lose progress.
 */
export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set) => ({
      category: "",
      setCategory: (category) => set({ category }),
      reset: () => set({ category: "" }),
    }),
    {
      name: "ordexe-onboarding",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
