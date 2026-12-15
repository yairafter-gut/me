import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Booker from "@/components/Booker";
import Icon from "@/components/Icon";
import { page } from "@/lib/schema";
import { pageMeta, SEO } from "@/lib/seo";
import { telHref, waHref } from "@/lib/site";

export const metadata: Metadata = pageMeta("/book");

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Dynamic H1 by search term (standing rule): approved headlines only, the term itself is never printed.
const H1_DEFAULT = 'קבעו שיחה עם עו"ד יאיר אפטרגוט';
const H1_RULES: { match: RegExp; h1: string }[] = [
  { match: /זום|zoom|וידאו|וידיאו|אונליין/i, h1: "ייעוץ משפטי בזום: בחרו מועד" },
  { match: /טלפון|טלפוני/, h1: 'שיחה בטלפון עם עו"ד, במועד שנוח לכם' },
  { match: /תאונת עבודה|תאונות עבודה/, h1: "ייעוץ על תאונת עבודה: קבעו שיחה" },
];

const FAQ = [
  { q: "השיחה מחייבת אותי במשהו?", a: "לא. זו שיחת ייעוץ ראשונית ללא התחייבות." },
  { q: "אני לא מסתדר עם זום.", a: "אפשר לבחור שיחה בטלפון, ויאיר יתקשר אליכם." },
  { q: "אפשר להמשיך את כל התיק מרחוק?", a: "ברוב המקרים כן: מסמכים בוואטסאפ וחתימה דיגיטלית. ליווי לוועדה נעשה פנים מול פנים." },
];

export default async function Book({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const term = (one(sp.kw) || one(sp.utm_term) || "").replace(/\+/g, " ").slice(0, 120);
  const h1 = (term && H1_RULES.find((r) => r.match.test(term))?.h1) || H1_DEFAULT;
  return (
    <>
      <JsonLd data={page({ path: "/book", name: "קביעת שיחת ייעוץ", description: SEO["/book"].description, crumbs: [{ name: "קביעת שיחה" }] })} />
      <article className="book">
        <header className="legal-hd">
          <p className="legal-kick">קביעת שיחה</p>
          <h1>{h1}</h1>
          <p>בוחרים שעה ביומן, ויאיר מתקשר אליכם בטלפון או בזום. אין צורך להגיע למשרד לשיחה הראשונה, וגם החתימה על המסמכים אפשרית מרחוק.</p>
        </header>
        <div className="bk" id="bk">
          <Booker />
          <aside className="bk-side">
            <div className="bk-box">
              <p className="bk-h">מה להכין לשיחה</p>
              <ul>
                <li>מכתבים מביטוח לאומי</li>
                <li>סיכומים רפואיים</li>
                <li>תאריך האירוע</li>
              </ul>
            </div>
            <div className="bk-box">
              <p className="bk-h">מעדיפים לדבר עכשיו?</p>
              <div className="bk-now">
                <a href={telHref()} className="btn-navy" data-track="call"><Icon name="phone" size={18} />התקשרו</a>
                <a href={waHref()} className="bk-wa" target="_blank" rel="noopener" data-track="whatsapp"><Icon name="wa" size={18} />WhatsApp</a>
              </div>
            </div>
          </aside>
        </div>
      </article>
      <section className="band faq">
        <h2>שאלות נפוצות</h2>
        <div className="faq-list">
          {FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }).replace(/</g, "\\u003c") }} />
      </section>
    </>
  );
}
