// One template for the city × practice-area pages, the torts pages, the appeal page and the
// Ministry of Defence city pages (data in lib/local.ts). Dynamic H1 by ?kw= / utm_term (standing rule);
// WhatsApp links pick up the H1 through WaPrefill like every other page.
import Link from "next/link";
import type { Metadata } from "next";
import JsonLd from "./JsonLd";
import Reviews from "./Reviews";
import Popup from "./Popup";
import LocalArea from "./LocalArea";
import { Hero, Proof, Process, Faq, Closing, AreaGrid } from "./Sections";
import { page } from "@/lib/schema";
import { meta } from "@/lib/seo";
import { areaBySlug, childrenOf } from "@/lib/areas";
import { LOCAL, CITIES, pickLocalHeadline, type LocalPage } from "@/lib/local";

const B = ' | עו"ד יאיר אפטרגוט';
const S = ' | עו"ד אפטרגוט';
export const localTitle = (l: LocalPage) => (l.title + B).length <= 60 ? l.title + B : (l.title + S).length <= 60 ? l.title + S : l.title;
export const localMeta = (l: LocalPage): Metadata => meta({ path: l.path, title: localTitle(l), description: l.description });

export function WhyYair() {
  const items = [
    ["מכיר את הביטוח הלאומי מבפנים", "התמחה בלשכה המשפטית של הביטוח הלאומי, מחוז חיפה, ויודע איך תיק נקרא בצד השני."],
    ["כ-15 שנה בעולם הביטוח", "מכיר את הפוליסות ואת הדרך שבה חברות הביטוח בוחנות תביעה."],
    ["אישי וזמין", "אותו עורך דין מהשיחה הראשונה ועד הוועדה. אפשר להיפגש במשרד, לדבר בטלפון או בווידאו, ולחתום על המסמכים מרחוק."],
  ];
  return (
    <section className="band rights" aria-labelledby="why-h">
      <h2 id="why-h">עורך הדין שהיה בצד השני</h2>
      <div className="rgrid">{items.map(([t, d]) => <div key={t}><b>{t}</b><p>{d}</p></div>)}</div>
    </section>
  );
}

export default function LocalView({ l, kw }: { l: LocalPage; kw?: string }) {
  const area = areaBySlug(l.area);
  const hub = area?.parent ? areaBySlug(area.parent) : area;
  const h1 = pickLocalHeadline(l, kw);
  // the same service in the other cities, and (for a city page) the service's main page
  const siblings = LOCAL.filter((x) => x.area === l.area && x.path !== l.path);
  const crumbs = [...(area ? [{ name: area.name, path: `/${area.slug}` }] : []), ...(l.city && l.area === "torts" ? [{ name: "נזיקין ונפילות", path: "/torts" }] : []), { name: l.name }];
  return (
    <>
      <JsonLd data={page({ path: l.path, name: localTitle(l), description: l.description, crumbs })} />
      <Hero h1={h1} sub={l.sub} area={area} points={l.sections.slice(0, 4).map((s) => s.t)} />
      <Proof />
      <section className="band rights">
        <h2>{l.name}: מה חשוב לדעת</h2>
        <div className="rgrid">{l.sections.map((s) => <div key={s.t}><b>{s.t}</b><p>{s.d}</p></div>)}</div>
      </section>
      <WhyYair />
      <Reviews />
      <Process />
      <Faq items={l.faq} area={l.area} />
      {siblings.length > 0 && (
        <section className="band areas" aria-labelledby="more-h">
          <h2 id="more-h">{area ? `עוד בתחום ${area.name}` : "עוד בנושא"}</h2>
          <ul className="city-links">
            {area && <li><Link href={`/${area.slug}`}>{area.name}: העמוד הראשי</Link></li>}
            {siblings.map((x) => <li key={x.path}><Link href={x.path}>{x.name}</Link></li>)}
          </ul>
        </section>
      )}
      {hub && <AreaGrid items={[hub, ...childrenOf(hub.slug)].filter((a) => a.slug !== l.area).slice(0, 6)} title="תחומים קרובים" />}
      <LocalArea area={area} />
      <Closing area={area} />
      <Popup area={area?.slug} />
    </>
  );
}

export { CITIES };
