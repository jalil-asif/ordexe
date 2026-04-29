import {
  LoginInput,
  SignInResponse,
} from "@/components/features/auth/SignInForm.schema";
import { apiFetch } from "@/lib/https";

export const signin = (data: LoginInput) => {
  return apiFetch<SignInResponse>("/auth/signin", {
    method: "POST",
    body: JSON.stringify(data),
  });
};
