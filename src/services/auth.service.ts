import type { User } from "@/types/user";
import { apiFetch } from "@/lib/https";

export const getMe = () => {
  return apiFetch<User>("/auth/me", {
    credentials: "include",
  });
};

export const logout = () => {
  return apiFetch("/auth/logout", {
    method: "POST",
    credentials: "include",
  });
};
