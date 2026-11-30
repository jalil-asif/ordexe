import * as z from "zod";
import { phoneProblem } from "../lib/phone";

const validPhone = (phone: string, ctx: z.RefinementCtx) => {
  const problem = phoneProblem(phone);
  if (problem) ctx.addIssue({ code: "custom", message: problem });
};

/** A required mobile number with its country code, as PhoneInput gives it. */
export const phoneSchema = z
  .string()
  .min(1, "Enter a phone number")
  .superRefine(validPhone);

/** An optional one: blank is fine. */
export const optionalPhoneSchema = z
  .string()
  .optional()
  .superRefine((phone, ctx) => {
    if (phone) validPhone(phone, ctx);
  });
