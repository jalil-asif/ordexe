import { z } from "zod";

export const signupSchema = z.object({
  email: z.email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" }),
});

export type SignupInput = z.infer<typeof signupSchema>;

export interface SignupResponse {
  accessToken: string;
}
