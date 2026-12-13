import JsonLd from "@/components/JsonLd";
import { page } from "@/lib/schema";
import type { Metadata } from "next";
import Icon from "@/components/Icon";
import LeadForm from "@/components/LeadForm";
import MapEmbed from "@/components/MapEmbed";
import Reviews from "@/components/Reviews";
import { pickHeadline } from "@/lib/areas";
import { SITE, telHref, waHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "צור קשר: משרד עורכי דין בקריית אתא",
  description: `משרד עו"ד יאיר אפטרגוט, ${SITE.street}, ${SITE.city}. נזקי גוף, ביטוח לאומי ונכי צה"ל. טלפון ו-WhatsApp ${SITE.phone}, מייל ${SITE.email}.`,
  alternates: { canonical: "/contact" },
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Contact({ searchParams }: { searchParams: SP }) {
  // Dynamic H1 by search term (standing rule).
  const sp = await searchParams;
  const hit = pickHeadline(undefined, one(sp.kw) || one(sp.utm_term));
  const h1 = hit ? `עורך דין ${hit.area.name} בקריית אתא` : "המשרד שלנו בקריית אתא";
  return (
    <>
      <JsonLd data={page({ path: "/contact", name: "צור קשר", description: String(metadata.description), type: "ContactPage", crumbs: [{ name: "צור קשר" }] })} />
      <article className="legal contact">
        <header className="legal-hd">
          <p className="legal-kick">צור קשר</p>
          <h1>{h1}</h1>
          <p>משרתים את קריית אתא, הקריות, חיפה והצפון. אפשר להגיע למשרד, להתקשר, לכתוב ב-WhatsApp או במייל.</p>
        </header>
        <div className="ct">
          <div className="ct-info">
            <ul className="ct-list">
              <li><span className="ct-ic"><Icon name="phone" size={22} /></span><div><small>טלפון</small><a href={telHref()} data-track="call" dir="ltr">{SITE.phone}</a></div></li>
              <li><span className="ct-ic wa"><Icon name="wa" size={22} /></span><div><small>WhatsApp</small><a href={waHref()} target="_blank" rel="noopener" data-track="whatsapp">שלחו הודעה</a></div></li>
              <li><span className="ct-ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6" /></svg></span><div><small>מייל</small><a href={`mailto:${SITE.email}`} dir="ltr">{SITE.email}</a></div></li>
              <li><span className="ct-ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" /></svg></span><div><small>כתובת המשרד</small><a href={SITE.gbp} target="_blank" rel="noopener">{SITE.street}, {SITE.city}</a></div></li>
            </ul>
            <p className="ct-note">פגישות במשרד בתיאום מראש. אפשר לנהל את רוב התיק גם בטלפון, ב-WhatsApp ובשיחות וידאו.</p>
            <MapEmbed />
          </div>
          <div className="ct-form">
            <LeadForm source="contact" title="השאירו פרטים ויאיר יחזור אליכם" idPrefix="ct" />
          </div>
        </div>
      </article>
      <Reviews />
    </>
  );
}
