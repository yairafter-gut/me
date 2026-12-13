import JsonLd from "@/components/JsonLd";
import { page, ID } from "@/lib/schema";
import Link from "next/link";
import Icon from "@/components/Icon";
import LeadForm from "@/components/LeadForm";
import { ABOUT } from "@/lib/about";
import { AREAS, pickHeadline } from "@/lib/areas";
import Reviews from "@/components/Reviews";
import { SITE, telHref, waHref } from "@/lib/site";

export const metadata = {
  title: 'אודות עו"ד יאיר אפטרגוט',
  description: 'עו"ד יאיר אפטרגוט: לוחם וחובש קרבי בגולני ונכה צה"ל, הוכשר בלשכה המשפטית של הביטוח הלאומי. ייצוג נפגעי גוף ומיצוי זכויות בקריית אתא.',
  alternates: { canonical: "/about" },
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const A = ABOUT;

export default async function AboutPage({ searchParams }: { searchParams: SP }) {
  // Dynamic H1 by search term (standing rule): name the practice area the visitor searched for.
  const sp = await searchParams;
  const hit = pickHeadline(undefined, one(sp.kw) || one(sp.utm_term));
  const h1 = hit ? `נעים להכיר, אני יאיר. עורך דין ${hit.area.name}.` : A.hero.title;
  return (
    <div className="ab">
      <JsonLd data={page({ path: "/about", name: metadata.title, description: metadata.description, type: "AboutPage", crumbs: [{ name: "אודות" }], about: { "@id": ID.person }, image: "/images/about-suit.jpg", extra: [{ "@type": "ProfilePage", "@id": `${SITE.url}/about#profile`, url: `${SITE.url}/about`, mainEntity: { "@id": ID.person } }] })} />
      {/* 1. hero: full-bleed portrait under a petrol gradient */}
      <section className="ab-hero">
        <img src={A.hero.img} alt='עו"ד יאיר אפטרגוט' width={1100} height={1650} fetchPriority="high" />
        <div className="ab-hero-tx">
          <p className="ab-kick">{A.hero.kicker}</p>
          <h1>{h1}</h1>
          <p className="ab-lead">{A.hero.sub}</p>
          <p className="ab-intro">{A.hero.intro}</p>
          <a href="#ab-form" className="ab-pill">לייעוץ ללא התחייבות</a>
        </div>
      </section>

      {/* 2. solid petrol slide */}
      <section className="ab-solid">
        <div>
          <span className="ab-no">01</span>
          <h2>{A.army.title}</h2>
          <p>{A.army.text}</p>
        </div>
      </section>

      {/* 3-4. photo slides */}
      {A.slides.map((s, i) => (
        <section key={s.title} className={`ab-slide${i % 2 ? " flip" : ""}`}>
          <figure>
            <img src={s.img} alt="" width={1100} height={1650} loading="lazy" />
            <figcaption><span className="ab-no">{String(i + 2).padStart(2, "0")}</span><h2>{s.title}</h2></figcaption>
          </figure>
          <div className="ab-slide-tx">{s.text.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div>
        </section>
      ))}

      {/* 5. light numbered list */}
      <section className="ab-list">
        <div>
          <h2>{A.areasTitle}</h2>
          <ol>
            {AREAS.map((a, i) => (
              <li key={a.slug}>
                <Link href={`/${a.slug}`}><span>{String(i + 1).padStart(2, "0")}</span><b>{a.name}</b><i aria-hidden="true">←</i></Link>
              </li>
            ))}
          </ol>
          <p className="ab-list-sub">{A.areasSub}</p>
        </div>
      </section>

      {/* 6. why us */}
      <section className="ab-hero ab-why">
        <img src={A.why.img} alt="" width={1100} height={1650} loading="lazy" />
        <div className="ab-hero-tx">
          <h2>{A.why.title}</h2>
          <p className="ab-intro">{A.why.text}</p>
        </div>
      </section>

      {/* 7. closing CTA */}
      <Reviews />

      <section className="ab-cta" id="ab-form">
        <div className="ab-cta-in">
          <div>
            <h2>{A.cta.title}</h2>
            <p>{A.cta.sub}</p>
            <div className="ab-cta-btns">
              <a href={telHref()} className="ab-pill"><Icon name="phone" size={18} /><span dir="ltr">{SITE.phone}</span></a>
              <a href={waHref()} className="ab-pill ghost" target="_blank" rel="noopener"><Icon name="wa" size={18} />WhatsApp</a>
            </div>
          </div>
          <LeadForm source="about" />
        </div>
      </section>
    </div>
  );
}
