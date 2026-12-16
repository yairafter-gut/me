// Central site settings. Env vars override the defaults without a code edit.
// Phone, address and profile link are taken from Yair's verified Google Business Profile.
export const SITE = {
  name: 'עו"ד יאיר אפטרגוט',
  tagline: "נזקי גוף ומיצוי זכויות",
  city: "קרית אתא",
  street: "בית לחם 6",
  geo: { lat: 32.8054362, lng: 35.1061548 },
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.aftergut-law.co.il",
  phone: process.env.NEXT_PUBLIC_PHONE || "050-477-4032",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "972504774032", // international format, no +
  email: process.env.NEXT_PUBLIC_EMAIL || "yair@aftergut-law.co.il",
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "GTM-KNR636BM",
  // Google Business Profile ("יאיר אפטרגוט עורך דין", CID 12878982401753298063)
  gbp: "https://maps.google.com/?cid=12878982401753298063",
};

// Social profiles. Leave a URL empty to hide it (footer + schema sameAs pick these up automatically).
export const SOCIAL: { key: "facebook" | "instagram"; label: string; url: string }[] = [
  { key: "facebook", label: "Facebook", url: process.env.NEXT_PUBLIC_FACEBOOK || "" },
  { key: "instagram", label: "Instagram", url: process.env.NEXT_PUBLIC_INSTAGRAM || "" },
];
export const socialUrls = () => SOCIAL.map((s) => s.url).filter(Boolean);

// Map embed of the Google Business Profile location (no API key needed).
export const MAP_EMBED = "https://maps.google.com/maps?q=" + encodeURIComponent("יאיר אפטרגוט עורך דין, בית לחם 6, קרית אתא") + "&z=16&hl=iw&output=embed";

export const telHref = () => `tel:${SITE.phone.replace(/[^0-9+]/g, "")}`;
export const waHref = (text = "שלום יאיר, אשמח לייעוץ") =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// E-mail links: fixed subject (Dan, 13.12): the address appears only in the footer and on /contact.
export const mailHref = () =>
  `mailto:${SITE.email}?subject=${encodeURIComponent("פנייה מהאתר לייעוץ משפטי דחוף")}&body=${encodeURIComponent("שלום יאיר,\n\nאשמח ליצירת קשר דחוף.\n\nשם:\nטלפון:\n")}`;

// Site pause (Yair, 16.12.2026): while true, every page shows the "coming soon" page (proxy.ts).
// To bring the site back: set SITE_PAUSED=0 in Vercel and redeploy (or revert this change).
export const PAUSED = (process.env.SITE_PAUSED ?? "1") !== "0";
