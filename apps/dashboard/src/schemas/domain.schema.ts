import * as z from "zod";

/**
 * Client-side check; the API normalizes and validates authoritatively.
 * Accepts pasted URLs ("https://www.shop.com/") and strips them to a host.
 */
export function toHostname(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
    .split(/[/?#]/)[0]
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
}

const HOSTNAME = /^(?=.{4,253}$)(?:(?!-)[a-z0-9-]{1,63}(?<!-)\.)+[a-z]{2,63}$/;

export const domainFormSchema = z.object({
  hostname: z
    .string()
    .transform(toHostname)
    .pipe(z.string().regex(HOSTNAME, "Enter a domain like www.yourshop.com")),
});

export type DomainFormInput = z.input<typeof domainFormSchema>;
export type DomainFormValues = z.output<typeof domainFormSchema>;
