import { SITE } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { page } from "@/lib/schema";
import type { Metadata } from "next";
import { PostGrid } from "@/components/Blog";
import { Closing } from "@/components/Sections";
import { POSTS } from "@/lib/blog";
import { pickHeadline } from "@/lib/areas";

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export const metadata: Metadata = {
  title: "מאמרים ומדריכים לנפגעי עבודה ותאונות",
  description: "מדריכים מעשיים מעו\"ד יאיר אפטרגוט: תאונות עבודה, דמי פגיעה, ועדות רפואיות בביטוח הלאומי, תאונות דרכים בדרך לעבודה ועוד.",
  alternates: { canonical: "/blog" },
  // indexed once every article has passed legal review
  robots: POSTS.every((p) => p.reviewed) ? undefined : { index: false, follow: true },
};

export default async function BlogIndex({ searchParams }: { searchParams: SP }) {
  // Dynamic H1 by search term (standing rule).
  const sp = await searchParams;
  const hit = pickHeadline(undefined, one(sp.kw) || one(sp.utm_term));
  return (
    <>
      <JsonLd data={page({ path: "/blog", name: "מאמרים ומדריכים", description: String(metadata.description), type: "CollectionPage", crumbs: [{ name: "מאמרים" }], extra: [{ "@type": "Blog", "@id": `${SITE.url}/blog#blog`, name: "מאמרים ומדריכים", url: `${SITE.url}/blog`, publisher: { "@id": `${SITE.url}/#office` }, inLanguage: "he-IL" }, { "@type": "ItemList", "@id": `${SITE.url}/blog#list`, itemListElement: POSTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE.url}/blog/${p.slug}`, name: p.title })) }] })} />
      <section className="band desk desk-page">
        <div className="desk-head">
          <div>
            <p className="desk-kick">מאמרים ומדריכים</p>
            <h1>{hit ? `מדריכים ל${hit.area.name}, מהשולחן של עו"ד אפטרגוט` : "מהשולחן של עו\"ד אפטרגוט"}</h1>
            <p className="desk-sub">כל מה שצריך לדעת אחרי פגיעה בעבודה או בתאונה: זכויות, טפסים, מועדים וטעויות שעולות בכסף.</p>
          </div>
        </div>
        <PostGrid />
      </section>
      <Closing />
    </>
  );
}
