// FAQ page (/faq): every question on the site in one place, grouped by topic.
// Sources: the general FAQ (home page), each practice area's FAQ (lib/areas.ts), plus EXTRA below:
// questions Israelis often search on Google (People Also Ask / autocomplete), checked against
// btl.gov.il and kolzchut.org.il (12.2026). Bar ad rules: no fee mentions, no promised outcomes.
import { AREAS } from "./areas";

export type Faq = { q: string; a: string };
export type FaqItem = Faq & { topic: TopicKey; href?: string; hrefLabel?: string };

export const TOPICS = [
  { key: "road", label: "תאונות דרכים" },
  { key: "work", label: "תאונות עבודה" },
  { key: "micro", label: "מיקרוטראומה" },
  { key: "btl", label: "ביטוח לאומי וועדות" },
  { key: "idf", label: 'נכי צה"ל' },
  { key: "terror", label: "נפגעי איבה" },
  { key: "ins", label: "תביעות ביטוח" },
  { key: "general", label: "עבודה עם המשרד" },
] as const;
export type TopicKey = (typeof TOPICS)[number]["key"];

/** practice area -> FAQ topic */
export const AREA_TOPIC: Record<string, TopicKey> = {
  "road-accidents": "road", "work-accidents": "work", "micro-trauma": "micro",
  "bituach-leumi": "btl", "general-disability": "btl", mobility: "btl", "disabled-child": "btl", "medical-committees": "btl",
  "idf-veterans": "idf", "terror-victims": "terror",
  "insurance-claims": "ins", "loss-of-work-capacity": "ins", "nursing-insurance": "ins",
};

/** shown on the home page and at the foot of every FAQ section */
export const GENERAL_FAQ: Faq[] = [
  { q: "מה קורה בשיחת הייעוץ הראשונית?", a: "מספרים ליאיר מה קרה, והוא בודק איתכם אילו זכויות ותביעות רלוונטיות למקרה שלכם. השיחה אינה מחייבת אתכם להמשיך." },
  { q: "אני גר רחוק מקרית אתא, אפשר לעבוד איתכם?", a: "כן. אפשר לנהל את רוב התיק בטלפון, ב-WhatsApp ובפגישות וידאו, ויאיר מגיע לוועדות ולדיונים." },
];

const EXTRA: (Faq & { topic: TopicKey })[] = [
  // road accidents
  { topic: "road", q: "מה לעשות מיד אחרי תאונת דרכים?", a: "קודם כל לקבל טיפול רפואי ולספר לרופא על כל כאב, גם קל. אחר כך לשמור את כל המסמכים הרפואיים והקבלות, לרשום את פרטי הרכבים, הביטוח והעדים, ולצלם את המקום. לא לחתום על שום מסמך של חברת הביטוח לפני שמתייעצים." },
  { topic: "road", q: "איך מחושב הפיצוי בתאונת דרכים?", a: "אין סכום קבוע. הפיצוי מורכב מכמה ראשי נזק: אובדן השתכרות בעבר ובעתיד, כאב וסבל (לפי תקנות שקובעות תקרה), עזרת הזולת, הוצאות רפואיות ונסיעות. הגובה תלוי בעיקר באחוזי הנכות, בגיל ובשכר לפני התאונה." },
  { topic: "road", q: "קיבלתי כסף מהביטוח הלאומי. זה מקטין את הפיצוי מחברת הביטוח?", a: "ככלל כן. בתביעת תאונת דרכים מנכים מהפיצוי את מה שהביטוח הלאומי משלם בגין אותה פגיעה. לכן נכון לתכנן את שתי התביעות יחד, ולא לוותר על אף אחת מהן." },
  // work accidents
  { topic: "work", q: "כמה זמן משלמים דמי פגיעה?", a: "עד 91 ימים מהיום שאחרי הפגיעה, למי שאינו מסוגל לעבוד בגללה. התשלום הוא 75% מהשכר הממוצע ברבעון שלפני הפגיעה, עד תקרה שקובע הביטוח הלאומי." },
  { topic: "work", q: "מה קורה אחרי שנגמרים 91 ימי דמי הפגיעה?", a: "אם נשארה פגיעה, מגישים תביעה לקביעת נכות מעבודה, וועדה רפואית קובעת את אחוזי הנכות. ככלל, נכות של 10% עד 19% מזכה במענק חד פעמי, ונכות של 20% ומעלה מזכה בקצבה חודשית." },
  // bituach leumi
  { topic: "btl", q: "מה להביא לוועדה רפואית של הביטוח הלאומי?", a: "תעודה מזהה, את כל המסמכים הרפואיים העדכניים (סיכומי אשפוז, בדיקות, חוות דעת), ורשימת תרופות. מותר להגיע עם מלווה, עם רופא מטעמכם ועם עורך דין, ולהסביר לוועדה איך הפגיעה משפיעה על החיים היומיומיים." },
  { topic: "btl", q: "מה ההבדל בין אחוזי נכות רפואית לדרגת אי כושר?", a: "בנכות כללית נקבעים שני דברים: אחוזי נכות רפואית לפי הליקויים, ודרגת אי כושר להשתכר לפי היכולת לעבוד. הזכאות לקצבה תלויה בשניהם, ולכן חשוב להציג לוועדה גם את המצב הרפואי וגם את ההשפעה שלו על העבודה." },
  // IDF
  { topic: "idf", q: "נפגעתי במילואים. אני יכול להיות מוכר כנכה צה\"ל?", a: "כן. חוק הנכים חל גם על משרתי מילואים, וגם על פגיעה בדרך לשירות ובחזרה ממנו. גם מחלה שנגרמה או החמירה בגלל השירות יכולה להיות מוכרת." },
  { topic: "idf", q: "מאיזה אחוז נכות מקבלים תגמול חודשי ממשרד הביטחון?", a: "ככלל, נכות של 20% ומעלה מזכה בתגמול חודשי, ונכות של 10% עד 19% מזכה במענק חד פעמי. מעבר לתגמול יש זכויות נוספות בשיקום, בטיפול רפואי ובלימודים, לפי אחוזי הנכות." },
  // terror
  { topic: "terror", q: "למי מגישים תביעה כנפגע פעולת איבה?", a: "התביעה מוגשת לביטוח הלאומי. את ההכרה באירוע עצמו כפעולת איבה נותנת הרשות המוסמכת במשרד הביטחון. נפגע מוכר זכאי לטיפול רפואי, לתגמולים ולשיקום, בדומה לנכי צה\"ל." },
  // insurance
  { topic: "ins", q: "תוך כמה זמן חברת הביטוח צריכה לשלם?", a: "לפי חוק חוזה הביטוח, תוך 30 יום מהיום שבו היו בידי חברת הביטוח המידע והמסמכים הדרושים לבירור התביעה. כשהיא מעכבת בלי הצדקה, אפשר לפנות לממונה על הביטוח או לבית המשפט." },
  // general
  { topic: "general", q: "אילו מסמכים כדאי להכין לפגישה הראשונה?", a: "כל מה שיש לכם: מסמכים רפואיים, מכתבים מהביטוח הלאומי, ממשרד הביטחון או מחברת הביטוח, תלושי שכר מהתקופה שלפני הפגיעה ופוליסות ביטוח. אם חסר משהו, נעזור לכם להשיג אותו." },
  { topic: "general", q: "אפשר להחליף עורך דין באמצע הטיפול?", a: "כן. מותר להחליף ייצוג בכל שלב, ועורך הדין החדש מקבל את התיק ומשלים את מה שנדרש. כדאי לבדוק לפני כן אילו מועדים קרובים כדי שלא יוחמצו." },
];

const seen = new Set<string>();
const uniq = (f: Faq) => (seen.has(f.a) ? false : (seen.add(f.a), true));

export const ALL_FAQ: FaqItem[] = [
  ...AREAS.flatMap((a) => a.faq.filter(uniq).map((f) => ({ ...f, topic: AREA_TOPIC[a.slug] || "general", href: `/${a.slug}`, hrefLabel: a.name }))),
  ...EXTRA.filter(uniq),
  ...GENERAL_FAQ.map((f) => ({ ...f, topic: "general" as TopicKey })),
].sort((x, y) => TOPICS.findIndex((t) => t.key === x.topic) - TOPICS.findIndex((t) => t.key === y.topic));
