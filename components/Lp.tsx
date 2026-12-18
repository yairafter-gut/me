import Icon from "./Icon";
import LeadForm from "./LeadForm";
import { SITE, telHref } from "@/lib/site";
import { RATING } from "@/lib/reviews";
import type { Area } from "@/lib/areas";

// Building blocks of the ad landing pages (/lp/[area]): short, one goal, no menu.

export function LpHeader() {
  return (
    <div className="hdr-wrap">
      <header className="hdr lp-hdr">
        <span className="brand">
          <img src="/images/monogram.jpg" alt="" width={72} height={40} />
          <span><b>{SITE.name}</b><small>{SITE.tagline}</small></span>
        </span>
        <a className="hdr-call" href={telHref()} data-track="call" aria-label={`התקשרו ${SITE.phone}`}><Icon name="phone" size={18} /><span dir="ltr">{SITE.phone}</span></a>
      </header>
    </div>
  );
}

export function LpFooter() {
  return (
    <footer className="lp-ftr">
      <p><b>{SITE.name}</b> · {SITE.street}, {SITE.city} (יש חניה) · א׳-ה׳ 09:00-19:00, ו׳ 09:00-12:00</p>
      <p><a href="/privacy">מדיניות פרטיות</a> · <a href="/terms">תנאי שימוש</a> · <a href="/accessibility">הצהרת נגישות</a></p>
      <p className="lp-note">האמור בעמוד אינו מהווה ייעוץ משפטי ואינו תחליף לייעוץ אישי.</p>
    </footer>
  );
}

/** Google rating badge, real numbers from lib/reviews (GBP). */
export function Rating({ light }: { light?: boolean }) {
  return (
    <a className={`lp-rate${light ? " light" : ""}`} href={SITE.gbp} target="_blank" rel="noopener">
      <b>{RATING.value}</b>
      <span className="lp-stars" aria-hidden="true">★★★★★</span>
      <span>ב-Google<span className="lp-cnt"> ({RATING.count} ביקורות)</span></span>
    </a>
  );
}

/** Early form, right under the hero: the page's main conversion point. */
export function LpForm({ area }: { area: Area }) {
  const proof = ["התמחה בלשכה המשפטית של הביטוח הלאומי", 'נכה צה"ל, לוחם וחובש קרבי בגולני', "כ-15 שנה בעולם הביטוח", "יאיר מלווה כל תיק באופן אישי"];
  return (
    <section className="band lp-form" id="form">
      <div className="lp-form-in">
        <div>
          <h2>בדיקת זכויות ללא התחייבות</h2>
          <p>השאירו שם וטלפון. יאיר יתקשר, ישמע מה קרה ויבדוק אילו זכויות קיימות.</p>
          <ul className="lp-proof">{proof.map((t) => <li key={t}><Icon name="check" size={18} />{t}</li>)}</ul>
        </div>
        <LeadForm source="lp-top" area={area.slug} title="" compact idPrefix="lpf" />
      </div>
    </section>
  );
}

/** About in three lines, the rest behind "קראו עוד". */
export function LpAbout({ area }: { area: Area }) {
  return (
    <section className="band lp-about">
      <div className="lp-about-in">
        <img src="/images/about-portrait.webp" alt={`עו"ד יאיר אפטרגוט, עורך דין ${area.name}`} width={1024} height={1536} loading="lazy" decoding="async" />
        <div>
          <h2>מי שעבר את זה בעצמו, יודע להילחם בשבילכם</h2>
          <p>עו"ד יאיר אפטרגוט שירת כלוחם וכחובש קרבי בגולני ונפגע בשירותו. כנכה צה"ל, הוא מכיר מניסיונו האישי את הדרך מול הוועדות הרפואיות והרשויות.</p>
          <details>
            <summary>קראו עוד על יאיר</summary>
            <p>את התמחותו עשה בלשכה המשפטית של המוסד לביטוח לאומי, מחוז חיפה, שם טיפל בערעורים וסייע בייצוג בבתי הדין לעבודה. הרקע כחובש קרבי עוזר לו לקרוא כל מסמך רפואי לעומק, לזהות מוקדם מה חסר בתיק ולהכין כל לקוח לוועדה.</p>
            <p>לצד זאת הוא מביא כ-15 שנות ניסיון בעולם הביטוח, בפוליסות בריאות, סיעוד, חיים ורכב. כל לקוח מלווה באופן אישי, מהתביעה הראשונה ועד מיצוי הזכויות.</p>
          </details>
        </div>
      </div>
    </section>
  );
}

export function LpFaq({ items }: { items: { q: string; a: string }[] }) {
  if (!items.length) return null;
  return (
    <section className="band faq">
      <h2>שאלות נפוצות</h2>
      <div className="faq-list">
        {items.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </div>
    </section>
  );
}
