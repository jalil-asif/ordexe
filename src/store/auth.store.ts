import { create } from "zustand";
import { getMe } from "@/services/auth.service";
import type { User } from "@/types/user";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  initializeAuth: () => Promise<void>;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true, // Start with loading true since we fetch on mount
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  logout: () => set({ user: null, isAuthenticated: false }),
  initializeAuth: async () => {
    try {
      set({ isLoading: true });
      const user = await getMe();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      // If unauthorized or network fails, clear user state
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
