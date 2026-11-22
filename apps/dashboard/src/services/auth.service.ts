import type { User } from "@/types/user";
import { api } from "@ordexe/shared/lib/https";

export interface GoogleVerifyResponse {
  user: User;
  isNew: boolean;
}

export const getUser = () => {
  return api.get<User>("/users/me");
};

/** Single-use nonce the API requires for the next Google sign-in. */
export const getAuthNonce = async (): Promise<string> => {
  const { nonce } = await api.get<{ nonce: string }>("/auth/nonce");
  return nonce;
};

/** The nonce goes by its cookie (see getAuthNonce), not in the body. */
export const verifyGoogleCredential = (credential: string) => {
  return api.post<GoogleVerifyResponse>("/auth/google/verify", {
    credential,
  });
};

export const logout = () => {
  return api.post("/auth/logout");
};

/** Ends every session of the current user, on all devices. */
export const logoutAll = () => {
  return api.post("/auth/logout-all");
};
