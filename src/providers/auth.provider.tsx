"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  useEffect(() => {
    // Only call initializeAuth once on mount
    initializeAuth();
  }, [initializeAuth]);

  return <>{children}</>;
}
