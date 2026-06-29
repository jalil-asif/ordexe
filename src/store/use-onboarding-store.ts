import { create } from "zustand";

export interface BrandTheme {
  id: string;
  name: string;
  bg: string;
  text: string;
  border: string;
}

export const BRAND_THEMES: BrandTheme[] = [
  {
    id: "primary",
    name: "Ordexe Blue",
    bg: "bg-primary",
    text: "text-primary",
    border: "border-primary",
  },
  {
    id: "indigo",
    name: "Indigo Rich",
    bg: "bg-indigo-500",
    text: "text-indigo-500",
    border: "border-indigo-500",
  },
  {
    id: "teal",
    name: "Teal",
    bg: "bg-teal-500",
    text: "text-teal-500",
    border: "border-teal-500",
  },
  {
    id: "cyan",
    name: "Cyan Rich",
    bg: "bg-cyan-500",
    text: "text-cyan-500",
    border: "border-cyan-500",
  },
  {
    id: "destructive",
    name: "Crimson Bold",
    bg: "bg-destructive",
    text: "text-destructive",
    border: "border-destructive",
  },
  {
    id: "chart-5",
    name: "Slate Modern",
    bg: "bg-chart-5",
    text: "text-chart-5",
    border: "border-chart-5",
  },
];

interface OnboardingStore {
  name: string;
  phone: string;
  slug: string;
  brandColor: string;
  category: string;
  isLoading: boolean;
  isInitialized: boolean;

  setName: (name: string) => void;
  setPhone: (phone: string) => void;
  setSlug: (slug: string) => void;
  setBrandColor: (brandColor: string) => void;
  setCategory: (category: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  initFromAuth: (user: { name?: string; email?: string } | null) => void;
  reset: () => void;
}

const initialState = {
  name: "",
  phone: "",
  slug: "",
  brandColor: "primary",
  category: "",
  isLoading: false,
  isInitialized: false,
};

export const useOnboardingStore = create<OnboardingStore>((set, get) => ({
  ...initialState,

  setName: (name) => set({ name }),
  setPhone: (phone) => set({ phone }),
  setSlug: (slug) => set({ slug }),
  setBrandColor: (brandColor) => set({ brandColor }),
  setCategory: (category) => set({ category }),
  setIsLoading: (isLoading) => set({ isLoading }),

  initFromAuth: (user) => {
    if (get().isInitialized) return;

    const name = user?.name || "";
    const slug = user?.email
      ? user.email.split("@")[0].toLowerCase().replace(/[^a-z0-9-]+/g, "").slice(0, 30)
      : (user?.name || "").toLowerCase().replace(/[^a-z0-9-]+/g, "").slice(0, 30);

    set({
      name,
      slug,
      phone: "",
      brandColor: "primary",
      isInitialized: true,
    });
  },

  reset: () => set(initialState),
}));
