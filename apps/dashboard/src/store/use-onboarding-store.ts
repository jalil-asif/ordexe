import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { LocationResult } from "@/services/location.service";
import type { PlanIntent } from "@/lib/subscription";

interface OnboardingStore {
  category: string;
  currencySymbol: string;
  location: LocationResult | null;
  logoPreview: string | null;
  /** Plan chosen on the pricing page, carried through sign-up. */
  planIntent: PlanIntent | null;
  /** Store created in step 2; step 3 subscribes it to a plan. */
  createdStoreId: string | null;
  setCategory: (category: string) => void;
  setCurrencySymbol: (symbol: string) => void;
  setLocation: (location: LocationResult | null) => void;
  setLogoPreview: (logoPreview: string | null) => void;
  setPlanIntent: (planIntent: PlanIntent | null) => void;
  setCreatedStoreId: (createdStoreId: string | null) => void;
  reset: () => void;
}

/**
 * Minimal onboarding store — holds only cross-page state (category, currency,
 * location, plan intent, created store) that must survive navigation between
 * wizard steps.
 *
 * Form fields (name, phone, slug, brandColor) are owned by React Hook Form.
 * Persisted to sessionStorage so a page reload doesn't lose progress.
 */
export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set) => ({
      category: "",
      currencySymbol: "৳",
      location: null,
      logoPreview: null,
      planIntent: null,
      createdStoreId: null,
      setCategory: (category) => set({ category }),
      setCurrencySymbol: (currencySymbol) => set({ currencySymbol }),
      setLocation: (location) => {
        set({
          location,
          currencySymbol: location?.currencySymbol || "৳",
        });
      },
      setLogoPreview: (logoPreview) => set({ logoPreview }),
      setPlanIntent: (planIntent) => set({ planIntent }),
      setCreatedStoreId: (createdStoreId) => set({ createdStoreId }),
      reset: () =>
        set({
          category: "",
          currencySymbol: "৳",
          location: null,
          logoPreview: null,
          planIntent: null,
          createdStoreId: null,
        }),
    }),
    {
      name: "ordexe-onboarding",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) =>
        Object.fromEntries(
          Object.entries(state).filter(([key]) => !["logoPreview"].includes(key)),
        ),
    },
  ),
);
