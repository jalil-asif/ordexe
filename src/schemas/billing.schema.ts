import * as z from "zod";
import { PAYMENT_PROVIDER } from "@/types/billing";

/** Matches the API: 01 + operator digit 3-9 + 8 digits, with optional +88. */
export const BD_MOBILE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

/** Provider-specific TrxID shapes, used for friendlier validation messages. */
const TRX_ID_RULES: Record<string, { regex: RegExp; hint: string }> = {
  [PAYMENT_PROVIDER.BKASH]: {
    regex: /^[A-Z0-9]{10}$/,
    hint: "bKash TrxIDs are 10 letters and numbers, e.g. 9HK7A1B2C3",
  },
  [PAYMENT_PROVIDER.NAGAD]: {
    regex: /^[A-Z0-9]{8,12}$/,
    hint: "Nagad TxnIDs are 8 to 12 letters and numbers",
  },
};

const GENERIC_TRX_ID = {
  regex: /^[A-Z0-9]{6,32}$/,
  hint: "Enter the transaction ID from your confirmation SMS",
};

export function getTrxIdHint(provider: string | undefined): string {
  return (provider && TRX_ID_RULES[provider]?.hint) || GENERIC_TRX_ID.hint;
}

/** Normalizes to the local 01XXXXXXXXX form the API stores. */
export function normalizeBdPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("88") ? digits.slice(2) : digits;
}

export const paymentRequestFormSchema = z
  .object({
    provider: z.string(),
    trxId: z
      .string()
      .trim()
      .min(1, "Transaction ID is required")
      .transform((value) => value.toUpperCase()),
    senderPhone: z
      .string()
      .trim()
      .min(1, "Sender number is required")
      .refine((value) => BD_MOBILE_REGEX.test(value.replace(/[\s-]/g, "")), {
        message: "Enter the bKash/Nagad number you paid from, e.g. 01712345678",
      }),
    note: z.string().trim().max(500, "Keep the note under 500 characters"),
  })
  .superRefine((values, ctx) => {
    const rule = TRX_ID_RULES[values.provider] ?? GENERIC_TRX_ID;
    if (!rule.regex.test(values.trxId)) {
      ctx.addIssue({ code: "custom", path: ["trxId"], message: rule.hint });
    }
  });

export type PaymentRequestFormInput = z.input<typeof paymentRequestFormSchema>;
export type PaymentRequestFormValues = z.output<typeof paymentRequestFormSchema>;
