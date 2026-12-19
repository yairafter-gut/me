import OpenNow from "./OpenNow";
import Link from "next/link";
import Icon from "./Icon";
import LeadForm from "./LeadForm";
import ConsultButton from "./ConsultButton";
import { AREAS, type Area } from "@/lib/areas";
import { SITE, telHref, waHref } from "@/lib/site";
import { GENERAL_FAQ, AREA_TOPIC } from "@/lib/faq";
import { Rating } from "./Lp";

/** Gold hand-drawn underline under the words of the H1 that echo the visitor's search. */
function Marked({ text, mark }: { text: string; mark?: string }) {
  const i = mark ? text.indexOf(mark) : -1;
  if (!mark || i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="h1-mark">{mark}<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9 C50 2 120 13 198 5" /></svg></span>
      {text.slice(i + mark.length)}
    </>
  );
}

export function Hero({ h1, sub, area, points, subH2, rating, loc, mark, openBadge }: { h1: string; sub: string; area?: Area; points: string[]; subH2?: boolean; rating?: boolean; loc?: string; mark?: string; openBadge?: boolean }) {
  return (
    <section className={openBadge ? "hero lp-hero-sheen" : "hero"}>
      <svg className="flourish" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M-40 560 C 200 600, 380 470, 520 330 C 640 200, 700 60, 640 70 C 580 80, 560 260, 620 420 C 660 520, 760 520, 900 420 C 1020 330, 1120 250, 1260 170" />
      </svg>
      <div className="hero-in">
        <div className="hero-head">
          <p className="kicker">{area ? area.name : "משרד עורכי דין לנזקי גוף"}</p>
          <h1><Marked text={h1} mark={mark} /></h1>
          {loc && <h2 className="hero-loc">{loc}</h2>}
          {rating && <Rating light />}
          {openBadge && <OpenNow />}
        </div>
        <figure className="hero-pic">
          <img src="/images/yair-cut.webp" alt='עו"ד יאיר אפטרגוט' width={1304} height={1178} fetchPriority="high" />
          <figcaption><b>עו"ד יאיר אפטרגוט</b><span>נכה צה"ל, לוחם וחובש קרבי בגולני</span></figcaption>
        </figure>
        <div className="hero-rest">
          {subH2 ? <h2 className="hero-sub">{sub}</h2> : <p className="hero-sub">{sub}</p>}
          <ul className="ticks">{points.map((p) => <li key={p}><Icon name="check" size={18} />{p}</li>)}</ul>
          <div className="hero-cta">
            <ConsultButton area={area?.slug} className="btn-gold btn-consult">לייעוץ ראשוני ללא התחייבות <span aria-hidden="true">←</span></ConsultButton>
            <div className="hero-alt">
              <a href={telHref()} className="btn-line" data-track="call"><Icon name="phone" size={18} /><span dir="ltr">{SITE.phone}</span></a>
              <a href={waHref()} className="btn-line" target="_blank" rel="noopener" data-track="whatsapp"><Icon name="wa" size={18} />WhatsApp</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Proof() {
  const items = [
    "הוכשר בביטוח הלאומי",
    "נכה צה\"ל בעצמו",
    "כ-15 שנה בעולם הביטוח",
    "ליווי אישי וזמין",
  ];
  return (
    <section className="proof" aria-label="למה אנחנו">
      {items.map((t) => <div key={t}><Icon name="check" size={18} /><b>{t}</b></div>)}
    </section>
  );
}

export function AreaGrid({ exclude, items, title }: { exclude?: string; items?: Area[]; title?: string }) {
  const list = (items || AREAS.filter((a) => a.main)).filter((a) => a.slug !== exclude);
  if (!list.length) return null;
  return (
    <section className="band areas">
      <h2>{title || (exclude ? "תחומים נוספים במשרד" : "במה נוכל לעזור לכם")}</h2>
      <div className="grid">
        {list.map((a) => (
          <Link key={a.slug} href={`/${a.slug}`} className="card">
            <span className="ic"><Icon name={a.icon} size={30} /></span>
            <b>{a.name}</b>
            <span>{a.short}</span>
            <em>לפרטים ←</em>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Rights({ area }: { area: Area }) {
  return (
    <section className="band rights">
      <h2>מה מגיע לכם</h2>
      <div className="rgrid">
        {area.rights.map((r) => <div key={r.t}><b>{r.t}</b><p>{r.d}</p></div>)}
      </div>
    </section>
  );
}

export function Tracks({ area }: { area: Area }) {
  if (!area.tracks) return null;
  return (
    <section className="band tracks">
      <h2>{area.tracksTitle || "שני מסלולי פיצוי, תיק אחד"}</h2>
      <div className="tgrid">
        {area.tracks.map((t, i) => (
          <div key={t.t} className={i === 2 ? "join" : ""}>
            <span className="tn">{i === 2 ? "+" : i + 1}</span>
            <b>{t.t}</b>
            <p>{t.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function About({ short, alt = 'עו"ד יאיר אפטרגוט, עורך דין נזקי גוף' }: { short?: boolean; alt?: string }) {
  return (
    <section className="band about" id="about">
      <div className="about-in">
        <img src="/images/about-portrait.webp" alt={alt} width={1024} height={1536} loading="lazy" decoding="async" />
        <div>
          <h2>מי שעבר את זה בעצמו, יודע להילחם בשבילכם</h2>
          <p>עו"ד יאיר אפטרגוט מייצג נפגעי גוף ופועל למיצוי זכויות מול המוסד לביטוח לאומי, משרד הביטחון וחברות הביטוח. יאיר מלווה כל לקוח באופן אישי, מקצועי וצמוד, מהגשת התביעה הראשונה ועד קבלת מלוא הפיצוי המגיע לו.</p>
          <p>יאיר שירת כלוחם וכחובש קרבי בגדוד 51 של חטיבת גולני, ונפגע במהלך שירותו הצבאי. כנכה צה"ל, הוא מכיר מניסיונו האישי את הדרך הארוכה מול הוועדות הרפואיות והרשויות, ואת המשמעות האמיתית של פגיעה גופנית על החיים.</p>
          <p>הרקע כחובש קרבי עוזר לו לקרוא כל מסמך רפואי בתיק לעומק, והוא מכיר היטב את עבודת הוועדות הרפואיות. כך הוא מזהה כבר בשלב מוקדם מה חסר בתיק, מכין כל לקוח לוועדה ומקפיד שהפגיעה, וההשפעה שלה על העבודה ועל החיים, יקבלו ביטוי מלא בתביעה.</p>
          {!short && (
            <>
              <p>את התמחותו עשה בלשכה המשפטית של המוסד לביטוח לאומי, מחוז חיפה. שם הכין כתבי טענות וחוות דעת משפטיות, טיפל בערעורים וסייע בייצוג בבתי הדין האזוריים לעבודה. ההיכרות מבפנים עם שיקולי המוסד היא יתרון ממשי עבור לקוחותיו, כבר משלב הגשת התביעה.</p>
              <p>לאחר הסמכתו צבר ניסיון במשרדים מובילים בתחום הנזיקין, בוועדות רפואיות ובוועדות ערר, בבתי משפט, בעריכת תחשיבי נזק ובמשא ומתן מול חברות הביטוח. לצד זאת הוא מביא כ-15 שנות ניסיון בעולם הביטוח, בפוליסות בריאות, סיעוד, חיים ורכב.</p>
            </>
          )}
          <div className="hero-cta"><ConsultButton>לבדיקת זכויות ללא התחייבות</ConsultButton><Link href="/about" className="btn-more">עוד על יאיר ←</Link></div>
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const steps = [
    ["שיחת ייעוץ", "מספרים לנו מה קרה. בודקים יחד אילו זכויות קיימות, בלי התחייבות."],
    ["בניית התיק", "אוספים מסמכים רפואיים וחוות דעת, וממלאים את הטפסים בדיוק הנדרש."],
    ["ייצוג בוועדות", "מכינים אתכם לוועדה הרפואית ומלווים אתכם בה, וגם בערר אם צריך."],
    ["קבלת הפיצוי", "משא ומתן או הליך משפטי, עד שהכסף שמגיע לכם בחשבון."],
  ];
  return (
    <section className="band process">
      <h2>איך זה עובד</h2>
      <ol>{steps.map(([t, d], i) => <li key={t}><span className="n">{i + 1}</span><b>{t}</b><p>{d}</p></li>)}</ol>
    </section>
  );
}


export function Faq({ items, area }: { items?: { q: string; a: string }[]; area?: string }) {
  const all = [...(items || []), ...GENERAL_FAQ];
  return (
    <section className="band faq">
      <h2>שאלות נפוצות</h2>
      <div className="faq-list">
        {all.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </div>
      <p className="faq-more"><Link href={area && AREA_TOPIC[area] ? `/faq?topic=${AREA_TOPIC[area]}` : "/faq"} className="btn-navy">לעוד שאלות ותשובות <span aria-hidden="true">←</span></Link></p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: all.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }).replace(/</g, "\\u003c") }} />
    </section>
  );
}

export function Closing({ area }: { area?: Area }) {
  return (
    <section className="closing" id="form">
      <div className="closing-in">
        <div>
          <h2>כל יום שעובר יכול לעלות לכם בזכויות</h2>
          <p>השאירו פרטים עכשיו, ויאיר יחזור אליכם בהקדם לשיחת ייעוץ ללא התחייבות.</p>
        </div>
        <LeadForm source="closing" area={area?.slug} title="" compact idPrefix="cl" />
      </div>
    </section>
  );
}
