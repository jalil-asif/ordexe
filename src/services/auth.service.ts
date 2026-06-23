import type { User } from "@/types/user";
import { apiFetch } from "@/lib/https";

export const getMe = () => {
  return apiFetch<User>("/auth/me", {
    credentials: "include",
  });
};
