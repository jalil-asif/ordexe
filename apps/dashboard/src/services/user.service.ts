import type { User, UpdateUserPayload } from "@/types/user";
import { api } from "@ordexe/shared/lib/https";

export const getUser = () => {
  return api.get<User>("/users/me");
};

export const updateUser = (payload: UpdateUserPayload) => {
  return api.patch<User>("/users/me", payload);
};
