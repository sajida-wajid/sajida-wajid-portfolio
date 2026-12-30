/**
 * Shared site configuration, read from environment variables.
 *
 * NEXT_PUBLIC_SITE_URL      Your live address, e.g.
 *                           https://sajida-wajid-portfolio.vercel.app
 *                           (set it after your first deploy; used for the
 *                           canonical link, Open Graph, sitemap and robots)
 * NEXT_PUBLIC_WHATSAPP_NUMBER
 *                           Your WhatsApp number in international format,
 *                           digits only, e.g. 923001234567 (92 = Pakistan,
 *                           no +, no spaces, no leading 0). Leave it unset
 *                           and every WhatsApp button stays hidden.
 *
 * NEXT_PUBLIC_* values are public by design (they appear in the page),
 * so never put a secret in one.
 */

const DEFAULT_SITE_URL = "https://sajida-wajid-portfolio.vercel.app";

function cleanSiteUrl(raw: string | undefined): string {
  const value = (raw ?? "").trim().replace(/\/+$/, "");
  if (!value) return DEFAULT_SITE_URL;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return DEFAULT_SITE_URL;
    return url.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = cleanSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

/** Digits only, 8–15 digits (ITU E.164 length), or "" when not configured. */
export function cleanWhatsAppNumber(raw: string | undefined): string {
  const digits = (raw ?? "").replace(/\D/g, "").replace(/^00/, "");
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : "";
}

export const WHATSAPP_NUMBER = cleanWhatsAppNumber(
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
);

export const HAS_WHATSAPP = WHATSAPP_NUMBER.length > 0;

/** https://wa.me/<number>?text=<prefilled message> */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Human-readable form for display, e.g. +923001234567 */
export function whatsappDisplay(): string {
  return HAS_WHATSAPP ? `+${WHATSAPP_NUMBER}` : "";
}
