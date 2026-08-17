import type { User } from "@/types/user";
import { api } from "@/lib/https";

export interface GoogleVerifyResponse {
  user: User;
  isNew: boolean;
}

export const getUser = () => {
  return api.get<User>("/users/me");
};

export const verifyGoogleCredential = (credential: string) => {
  return api.post<GoogleVerifyResponse>("/auth/google/verify", { credential });
};

export const logout = () => {
  return api.post("/auth/logout");
};
