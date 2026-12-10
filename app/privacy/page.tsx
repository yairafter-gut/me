import { SITE } from "@/lib/site";
export const metadata = { title: "מדיניות פרטיות" };
export default function Privacy() {
  return (
    <section className="band legal">
      <h1>מדיניות פרטיות</h1>
      <p>הפרטים שאתם משאירים באתר (שם וטלפון, ולעיתים תחום הפנייה) משמשים אך ורק לחזרה אליכם בנוגע לפנייתכם ולמתן שירות משפטי. ההודעות נשלחות בטלפון, ב-SMS או ב-WhatsApp.</p>
      <p>האתר משתמש בכלי מדידה ופרסום של Google (Google Analytics, Google Ads ו-Google Tag Manager), הנעזרים בקובצי עוגיות כדי למדוד את יעילות הפרסום. ניתן לחסום עוגיות בהגדרות הדפדפן.</p>
      <p>המידע לא יימסר לצד שלישי, למעט ספקי שירות הפועלים מטעמנו (אחסון, שליחת הודעות) או כנדרש בדין. לבקשת עיון, תיקון או מחיקה של המידע פנו אלינו בטלפון <span dir="ltr">{SITE.phone}</span>.</p>
    </section>
  );
}
