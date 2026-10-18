/** Bangladeshi mobile, with or without the 88 country code. */
const BD_MOBILE = /^(?:88)?01[3-9]\d{8}$/;
/** Looks like a Bangladeshi number, so it must be a valid one. */
const BD_PREFIX = /^(?:88)?01/;

/**
 * Same rule as the API (ordexe-api common/utils/phone.util.ts): a valid
 * Bangladeshi mobile, or any other number with 7 to 15 digits.
 */
export function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  if (BD_PREFIX.test(digits)) return BD_MOBILE.test(digits);
  return digits.length >= 7 && digits.length <= 15;
}

export const INVALID_PHONE_MESSAGE = "Enter a valid phone number";
