import {
  type CountryCode,
  parsePhoneNumberFromString,
} from "libphonenumber-js/mobile";

/**
 * The countries whose mobile numbers we take (WhatsApp needs one), with the
 * word for them in messages, the same list as the API (ordexe-api
 * common/utils/phone.util.ts). Their numbering rules come from
 * libphonenumber-js. Bangladesh only while EPS takes no other numbers; the
 * PhoneInput has +880 fixed. To take another country, add it here, in the
 * API and in the PhoneInput.
 */
export const PHONE_COUNTRIES = [
  { iso: "BD", name: "Bangladeshi" },
] as const satisfies readonly { iso: CountryCode; name: string }[];

/**
 * Why a phone number is not taken, or null if it is: it must carry its
 * country code, + and digits only (+8801712345678), and be a mobile number
 * of a country we take.
 */
export function phoneProblem(phone: string): string | null {
  const parsed = /^\+\d+$/.test(phone)
    ? parsePhoneNumberFromString(phone)
    : undefined;
  if (!parsed) {
    return "Enter the number with its country code, e.g. +8801712345678";
  }
  const name = PHONE_COUNTRIES.find((c) => c.iso === parsed.country)?.name;
  if (!name) return "Phone numbers from this country are not supported yet";
  // Only the saved form: the library also takes +88001712... as valid.
  return parsed.isValid() && parsed.number === phone
    ? null
    : `Enter a valid ${name} mobile number`;
}

export const isValidPhone = (phone: string) => phoneProblem(phone) === null;

/**
 * A number typed or saved the local way (01712 345678, +880 01712...) with
 * its country code, or null if it is not one we take. A number without a
 * country code is taken as Bangladeshi, the only country we take yet.
 */
export function toE164(raw: string): string | null {
  const phone = parsePhoneNumberFromString(raw, "BD")?.number;
  return phone && isValidPhone(phone) ? phone : null;
}
