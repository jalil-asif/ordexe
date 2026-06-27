import type { User } from "@/types/user";
import { api } from "@/lib/https";

export const getMe = () => {
  return api.get<User>("/auth/me");
};

export const logout = () => {
  return api.post("/auth/logout");
};
