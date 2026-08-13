import type { User } from "@/types/user";
import { api } from "@/lib/https";

export const getUser = () => {
  return api.get<User>("/auth/user");
};

export const logout = () => {
  return api.post("/auth/logout");
};
