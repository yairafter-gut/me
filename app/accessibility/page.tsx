import { SITE } from "@/lib/site";
export const metadata = { title: "הצהרת נגישות" };
export default function A11y() {
  return (
    <section className="band legal">
      <h1>הצהרת נגישות</h1>
      <p>אנו רואים חשיבות רבה בהנגשת האתר לאנשים עם מוגבלות. האתר נבנה בהתאם לתקן הישראלי 5568 ולהנחיות WCAG 2.1 ברמה AA: מבנה כותרות תקין, ניווט מלא במקלדת, טקסט חלופי לתמונות, ניגודיות צבעים מספקת והתאמה למסכים ניידים.</p>
      <p>אם נתקלתם בבעיית נגישות, נשמח לשמוע ולתקן. רכז הנגישות: {SITE.name}, טלפון <span dir="ltr">{SITE.phone}</span>.</p>
      <p>תאריך עדכון ההצהרה: דצמבר 2026.</p>
    </section>
  );
}
