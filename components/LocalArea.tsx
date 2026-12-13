// Local SEO band: names the service together with the towns served, the office address and hours.
// Shown on every practice-area page (and on the contact page without an area).
import type { Area } from "@/lib/areas";
import { SITE } from "@/lib/site";
import s from "./LocalArea.module.css";

const TOWNS = ["קריית אתא", "קריית ביאליק", "קריית מוצקין", "קריית ים", "קריית חיים", "חיפה", "נשר", "טירת כרמל", "עכו", "שפרעם", "כפר ביאליק", "רכסים"];

const Pin = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" /></svg>
);

export default function LocalArea({ area }: { area?: Area }) {
  const what = area ? `עורך דין ${area.name}` : "עורך דין נזקי גוף ומיצוי זכויות";
  return (
    <section className={`band ${s.local}`} aria-labelledby="local-h">
      <div className={s.in}>
        <div className={s.tx}>
          <h2 id="local-h">{what} בקריות, בחיפה ובצפון</h2>
          <p>
            המשרד של עו&quot;ד יאיר אפטרגוט נמצא ב{SITE.city}, ברחוב {SITE.street}, ויש חניה בסמוך.
            {area ? ` לקוחות בתחום ${area.name} מגיעים אלינו מכל הקריות, מחיפה ומהצפון.` : " לקוחות מגיעים אלינו מכל הקריות, מחיפה ומהצפון."}
            {" "}מי שמתקשה להגיע יכול להיפגש בטלפון, בשיחת וידאו או בביקור בית.
          </p>
          <ul className={s.towns} aria-label="אזורי שירות">
            {TOWNS.map((t) => <li key={t}><Pin />{t}</li>)}
          </ul>
        </div>
        <address className={s.card}>
          <b>{SITE.name}</b>
          <a href={SITE.gbp} target="_blank" rel="noopener"><Pin />{SITE.street}, {SITE.city}</a>
          <span>א&apos;-ה&apos; 09:00-19:00 · ו&apos; 09:00-12:00</span>
        </address>
      </div>
    </section>
  );
}
