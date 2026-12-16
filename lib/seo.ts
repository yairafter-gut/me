// SEO metadata: one place for titles, descriptions and Open Graph tags.
// Limits (checked by scripts/check-seo.mjs): title 30-60 chars, description 120-155 chars.
// Titles name the service only, no area (Yair 2026-12-15: location must not limit the audience).
// Bar ad rules: no fee references, no promised outcomes.
import type { Metadata } from "next";
import { SITE } from "./site";

export const OG_IMAGE = { url: "/images/og-2026-12.jpg", width: 1200, height: 630, alt: 'עו"ד יאיר אפטרגוט, נזקי גוף ומיצוי זכויות' };

/** Full metadata for a page. `title` is the whole <title>, no template is added. */
export function meta({ title, description, path, type = "website", noindex }: { title: string; description: string; path: string; type?: "website" | "article"; noindex?: boolean }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type, title, description, url: path, siteName: SITE.name, locale: "he_IL", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

const B = ' | עו"ד יאיר אפטרגוט';
const S = ' | עו"ד אפטרגוט';

// Per-page titles and descriptions. Keys are paths.
export const SEO: Record<string, { title: string; description: string }> = {
  "/": {
    title: 'עו"ד יאיר אפטרגוט | נזקי גוף, ביטוח לאומי ותביעות ביטוח',
    description: 'משרד עורכי דין לנפגעי גוף: תאונות דרכים ועבודה, ביטוח לאומי, נכי צה"ל, נפגעי איבה ותביעות ביטוח. ייעוץ ללא התחייבות.',
  },
  "/road-accidents": {
    title: "עורך דין תאונות דרכים" + B,
    description: 'נפגעתם בתאונת דרכים? עו"ד יאיר אפטרגוט מטפל בתביעה מול חברת הביטוח ומול הביטוח הלאומי במקביל. ייעוץ ראשוני ללא התחייבות.',
  },
  "/work-accidents": {
    title: "עורך דין תאונות עבודה" + B,
    description: "נפגעתם בעבודה? דמי פגיעה, נכות מעבודה ותביעה נגד המעסיק, עם עורך דין שהתמחה בלשכה המשפטית של הביטוח הלאומי בחיפה. ייעוץ ללא התחייבות.",
  },
  "/micro-trauma": {
    title: "עורך דין מיקרוטראומה" + B,
    description: "פגיעה מתנועות חוזרות בעבודה? הכרה במיקרוטראומה כתאונת עבודה בביטוח הלאומי ובבית הדין האזורי לעבודה. ייעוץ ללא התחייבות.",
  },
  "/bituach-leumi": {
    title: "עורך דין ביטוח לאומי" + B,
    description: "תביעות מול הביטוח הלאומי: נכות כללית, נכות מעבודה, ניידות, ילד נכה וועדות רפואיות. עורך דין שהתמחה בלשכה המשפטית של המוסד בחיפה. ייעוץ ללא התחייבות.",
  },
  "/idf-veterans": {
    title: 'עורך דין נכי צה"ל ומשרד הביטחון' + S,
    description: 'נפגעתם בשירות? הכרה באגף השיקום, ועדות רפואיות ותגמולים, עם עורך דין שהוא נכה צה"ל בעצמו, לוחם וחובש קרבי בגולני. ייעוץ ללא התחייבות.',
  },
  "/terror-victims": {
    title: "עורך דין נפגעי פעולות איבה" + S,
    description: "הכרה כנפגעי פעולות איבה בביטוח הלאומי, תגמולים, שיקום וגם פגיעות נפשיות ופוסט טראומה. ליווי אישי ורגיש. ייעוץ ללא התחייבות.",
  },
  "/insurance-claims": {
    title: "עורך דין תביעות ביטוח" + B,
    description: 'חברת הביטוח דחתה את התביעה? עו"ד יאיר אפטרגוט קורא את הפוליסה ונלחם על התגמולים: אובדן כושר עבודה, סיעוד, תאונות אישיות ומחלות קשות. ייעוץ ללא התחייבות.',
  },
  "/general-disability": {
    title: "עורך דין נכות כללית" + B,
    description: "תביעה לקצבת נכות כללית בביטוח הלאומי: אחוזי נכות רפואית ודרגת אי כושר להשתכר. הכנת התיק וליווי בוועדה הרפואית. ייעוץ ללא התחייבות.",
  },
  "/mobility": {
    title: "עורך דין גמלת ניידות" + B,
    description: "גמלת ניידות מהביטוח הלאומי: קצבה חודשית והטבות ברכב למי שיש לו מוגבלות ברגליים. הכנה לוועדה הרפואית וערר על החלטות. ייעוץ ללא התחייבות.",
  },
  "/disabled-child": {
    title: "עורך דין קצבת ילד נכה" + S,
    description: "קצבת ילד נכה מהביטוח הלאומי: בדיקת זכאות, הכנת המסמכים וליווי בוועדה ובערר, כדי שתוכלו להתרכז בילד. ייעוץ ללא התחייבות.",
  },
  "/medical-committees": {
    title: "ייצוג בוועדות רפואיות וערר בביטוח לאומי" + S,
    description: "לפני ועדה רפואית או ערר בביטוח הלאומי? הכנה לשאלות, מסמכים וחוות דעת, וייצוג בוועדה עם עורך דין שהכיר את המוסד מבפנים. ייעוץ ללא התחייבות.",
  },
  "/loss-of-work-capacity": {
    title: "עורך דין אובדן כושר עבודה" + S,
    description: "חברת הביטוח או קרן הפנסיה מסרבות לשלם אובדן כושר עבודה? קוראים את הפוליסה, מוכיחים את הזכאות ונלחמים על התגמול החודשי. ייעוץ ללא התחייבות.",
  },
  "/nursing-insurance": {
    title: "עורך דין ביטוח סיעודי" + B,
    description: "בן משפחה זקוק לסיעוד? מאתרים את כל הפוליסות, מגישים תביעה לחברת הביטוח ולקופת החולים ומטפלים בדחייה. ייעוץ ללא התחייבות.",
  },
  "/practice-areas": {
    title: "תחומי עיסוק: נזקי גוף וביטוח לאומי" + S,
    description: 'תחומי העיסוק של עו"ד יאיר אפטרגוט: תאונות דרכים ועבודה, ביטוח לאומי, נכי צה"ל, נפגעי איבה ותביעות ביטוח. הסבר קצר על כל תחום.',
  },
  "/about": {
    title: 'אודות עו"ד יאיר אפטרגוט: נכה צה"ל ועורך דין נזקי גוף',
    description: 'עו"ד יאיר אפטרגוט: עורך דין נזקי גוף ומיצוי זכויות, לוחם וחובש קרבי בגולני ונכה צה"ל, התמחה בלשכה המשפטית של הביטוח הלאומי, מחוז חיפה, וכ-15 שנה בעולם הביטוח. מלווה נפגעי גוף באופן אישי, מהתביעה הראשונה ועד מיצוי הזכויות.',
  },
  "/contact": {
    title: "צור קשר: משרד עורכי דין לנזקי גוף" + B,
    description: `משרד עו"ד יאיר אפטרגוט, ${SITE.street}, ${SITE.city}, יש חניה. נזקי גוף, ביטוח לאומי ונכי צה"ל. טלפון ו-WhatsApp ${SITE.phone}. א'-ה' 9:00-19:00, ו' 9:00-12:00.`,
  },
  "/blog": {
    title: "מאמרים ומדריכים לנפגעי עבודה ותאונות" + B,
    description: 'מדריכים מעשיים מעו"ד יאיר אפטרגוט: תאונות עבודה, דמי פגיעה, ועדות רפואיות בביטוח הלאומי, תאונות דרכים בדרך לעבודה, מועדים וטעויות נפוצות.',
  },
  "/privacy": {
    title: "מדיניות פרטיות" + B,
    description: 'מדיניות הפרטיות של אתר עו"ד יאיר אפטרגוט: איזה מידע נאסף בטפסים ובעוגיות, למה הוא משמש, למי הוא נמסר ומהן הזכויות שלכם לפי חוק הגנת הפרטיות.',
  },
  "/terms": {
    title: "תנאי שימוש ומידע משפטי" + B,
    description: 'תנאי השימוש באתר עו"ד יאיר אפטרגוט: המידע באתר אינו ייעוץ משפטי, מתי נוצרים יחסי עורך דין-לקוח, מועדים והתיישנות, קניין רוחני ואחריות.',
  },
  "/accessibility": {
    title: "הצהרת נגישות" + B,
    description: 'הצהרת הנגישות של אתר עו"ד יאיר אפטרגוט: התאמות לפי ת"י 5568 ו-WCAG ברמה AA, תפריט הנגישות, הסדרי נגישות במשרד בקרית אתא ופרטי רכז הנגישות.',
  },
};

export const pageMeta = (path: string, extra?: { noindex?: boolean }) => meta({ ...SEO[path], path, ...extra });
