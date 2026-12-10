// Central site settings. Phone/WhatsApp come from env so they can change without a code edit.
export const SITE = {
  name: 'עו"ד יאיר אפטרגוט',
  tagline: "נזקי גוף ומיצוי זכויות",
  city: "קריית אתא",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://example.co.il",
  phone: process.env.NEXT_PUBLIC_PHONE || "050-000-0000",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "972500000000", // international format, no +
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "GTM-KNR636BM",
};

export const telHref = () => `tel:${SITE.phone.replace(/[^0-9+]/g, "")}`;
export const waHref = (text = "שלום, אשמח לייעוץ ראשוני ללא התחייבות") =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
