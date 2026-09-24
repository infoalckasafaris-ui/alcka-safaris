// Builds a wa.me deep link from whatever format the WhatsApp number is
// stored in (spaces, dashes, a leading +) — WhatsApp's link format only
// accepts digits. Returns null if no usable number is configured, so
// callers can hide the CTA entirely rather than link to a broken chat.
export function buildWhatsAppLink(rawNumber: string | null | undefined, message: string): string | null {
  if (!rawNumber) return null;
  const digits = rawNumber.replace(/[^0-9]/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
