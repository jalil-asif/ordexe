/**
 * A wa.me link. Local Bangladeshi numbers (01XXXXXXXXX) get the 88 country
 * code, as the API does for the store's number; wa.me needs it. Without a
 * phone, WhatsApp asks who to send the text to.
 */
export function whatsAppLink(phone?: string | null, text?: string): string {
  let digits = (phone ?? "").replace(/\D/g, "");
  if (digits.startsWith("01") && digits.length === 11) digits = `88${digits}`;
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}
