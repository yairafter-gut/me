import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Icon from "@/components/Icon";
import { Closing } from "@/components/Sections";
import { pageMeta, SEO } from "@/lib/seo";
import { page, serviceId } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { AREAS, GROUPS, areasIn, pickHeadline } from "@/lib/areas";
import { PRACTICE as P } from "@/lib/practice";

export const metadata = pageMeta("/practice-areas");

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function PracticeAreasPage({ searchParams }: { searchParams: SP }) {
  // Dynamic H1 by search term (standing rule): lead with the area the visitor searched for.
  const sp = await searchParams;
  const hit = pickHeadline(undefined, one(sp.kw) || one(sp.utm_term));
  const h1 = hit ? `עורך דין ${hit.area.name} ועוד תחומי עיסוק` : P.h1;
  const seo = SEO["/practice-areas"];
  return (
    <>
      <JsonLd data={page({
        path: "/practice-areas", type: "CollectionPage", name: seo.title, description: seo.description, crumbs: [{ name: "תחומי עיסוק" }],
        props: { mainEntity: { "@type": "ItemList", itemListElement: AREAS.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE.url}/${a.slug}`, name: a.name, item: { "@id": serviceId(a) } })) } },
      })} />
      <article className="legal pa">
        <header className="legal-hd">
          <p className="legal-kick">{P.kicker}</p>
          <h1>{h1}</h1>
          <p>{P.sub}</p>
        </header>

        <section className="band pa-exp" aria-labelledby="pa-exp-h">
          <h2 id="pa-exp-h">{P.expTitle}</h2>
          <p className="pa-intro">{P.expIntro}</p>
          <div className="pa-exp-grid">
            {P.exp.map((e) => (
              <div key={e.t}>
                <span className="ic"><Icon name={e.icon} size={28} /></span>
                <b>{e.t}</b>
                <p>{e.d}</p>
              </div>
            ))}
          </div>
          <p className="pa-more"><Link href="/about">להכיר את יאיר ←</Link></p>
        </section>

        <section className="band areas pa-areas" aria-labelledby="pa-areas-h">
          <h2 id="pa-areas-h">{P.areasTitle}</h2>
          {GROUPS.map((g) => (
            <div key={g.key} className="pa-group">
              <div className="pa-gh">
                <h3>{g.label}</h3>
                <p>{P.groups[g.key]}</p>
              </div>
              <div className="grid">
                {areasIn(g.key).map((a) => (
                  <Link key={a.slug} href={`/${a.slug}`} className={`card${a.main ? " pa-hub" : ""}`}>
                    <span className="ic"><Icon name={a.icon} size={30} /></span>
                    <b>{a.name}</b>
                    <span>{a.short}</span>
                    <em>לעמוד המלא ←</em>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      </article>
      <Closing />
    </>
  );
}
