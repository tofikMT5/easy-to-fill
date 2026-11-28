/** Build a wa.me link from a customer phone number + message. */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  let num = digits;
  if (digits.length === 10) num = "91" + digits; // Indian local number
  if (digits.length === 11 && digits.startsWith("0")) num = "91" + digits.slice(1); // leading 0
  if (!num) return "https://wa.me/";
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export function buildShareMessage(opts: { shopName: string; formTitle: string; url: string }): string {
  return (
    `नमस्ते जी,\n\n` +
    `आपका फॉर्म "${opts.formTitle}" ${opts.shopName} से भेजा गया है।\n` +
    `यहाँ से भरें (1 बार ही उपयोग योग्य):\n${opts.url}\n\n` +
    `धन्यवाद`
  );
}

/** Mask a phone number to show only the last 4 digits (list display). */
export function maskPhone(phone?: string | null): string {
  if (!phone) return "—";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "••••";
  return "•••• " + digits.slice(-4);
}

export function last4(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  return digits.slice(-4);
}
