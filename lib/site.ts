// Central site settings. Env vars override the defaults without a code edit.
// Phone, address and profile link are taken from Yair's verified Google Business Profile.
export const SITE = {
  name: 'עו"ד יאיר אפטרגוט',
  tagline: "נזקי גוף ומיצוי זכויות",
  city: "קריית אתא",
  street: "בית לחם 6",
  geo: { lat: 32.8054362, lng: 35.1061548 },
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.aftergut-law.co.il",
  phone: process.env.NEXT_PUBLIC_PHONE || "050-477-4032",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "972504774032", // international format, no +
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "GTM-KNR636BM",
  // Google Business Profile ("יאיר אפטרגוט עורך דין", CID 12878982401753298063)
  gbp: "https://maps.google.com/?cid=12878982401753298063",
};

export const telHref = () => `tel:${SITE.phone.replace(/[^0-9+]/g, "")}`;
export const waHref = (text = "שלום, אשמח לייעוץ ראשוני") =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
