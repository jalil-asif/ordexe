import { toE164 } from "./phone";

/**
 * A wa.me link, which wants the number with its country code. Saved numbers
 * have it; a local one typed elsewhere (a store's WhatsApp link) gets it.
 * Without a phone, WhatsApp asks who to send the text to.
 */
export function whatsAppLink(phone?: string | null, text?: string): string {
  const digits = (toE164(phone ?? "") ?? phone ?? "").replace(/\D/g, "");
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}
