import {
  LoginInput,
  SignInResponse,
} from "@/components/features/auth/SignInForm.schema";
import {
  SignupInput,
  SignupResponse,
} from "@/components/features/auth/SignUpForm.schema";
import { apiFetch } from "@/lib/https";

export const signin = (data: LoginInput) => {
  return apiFetch<SignInResponse>("/auth/signin", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const signup = (data: SignupInput) => {
  return apiFetch<SignupResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const getMe = () => {
  return apiFetch<any>("/auth/me", {
    credentials: "include",
  });
};
