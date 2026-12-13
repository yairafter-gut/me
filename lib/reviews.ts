// Real Google reviews, copied word for word from Yair's Google Business Profile (fetched 13.12.2026).
// Never add, edit or invent a review here: Bar advertising rules (rule 2A, 3(11)) forbid misleading testimonials.
// Reviewer names are shown as initials only: rule 3(9) needs a client's written consent before his name appears on the site.
// To show a full name, keep the client's signed consent on file and set `name`.
export type Review = { initials: string; name?: string; text: string; date: string };

export const REVIEWS: Review[] = [
  {
    initials: "ד.א.",
    text: "ממליץ מאוד על עורך דין יאיר אפטרגוט שטיפל בתיק תאונת דרכים שעברתי במקצועיות ובכישרון רב, הן בביטוח הלאומי והן מול ועדות שונות בביטוח הלאומי עד לקבלת הפיצוי שהגיע לי. עורך דין אפטרגוט היה תמיד זמין עבורי ונלחם על מנת שאקבל כל המגיע לי. ישר כוח!!",
    date: "דצמבר 2026",
  },
  {
    initials: "א.ל.",
    text: "עורך דין מקצועי ומנוסה מאוד בתחומו, המפגין ידע רב, בקיאות ומקצועיות לצד יחס אישי, אדיב, שירותי וסבלני. מעניק תחושת ביטחון לאורך כל הדרך. מומלץ בחום!",
    date: "דצמבר 2026",
  },
  {
    initials: "מ.ח.",
    text: "איש מקצוע מהשורה הראשונה!\nמסביר תמיד בבירור ובגובה העיניים, אדם ישר ונעים.\nממליץ בחום!!!",
    date: "דצמבר 2026",
  },
  {
    initials: "ד.ב.",
    text: "מקצוען ברמה גבוהה!\nמכיר את כל התהליכים - מרגישים את הניסיון\nממליץ בחום!",
    date: "דצמבר 2026",
  },
  {
    initials: "S.L.",
    text: "אדם מקצוען ישר וסבלני\nמומלץ מאוד",
    date: "דצמבר 2026",
  },
];

// Shown next to the slider; keep in step with the profile.
export const RATING = { value: "5.0", count: REVIEWS.length };
