import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import FaqSearch from "@/components/FaqSearch";
import { Closing } from "@/components/Sections";
import { page } from "@/lib/schema";
import { waHref } from "@/lib/site";
import { pickHeadline } from "@/lib/areas";
import { ALL_FAQ, AREA_TOPIC, TOPICS, type TopicKey } from "@/lib/faq";

export const metadata: Metadata = {
  title: "שאלות ותשובות: תאונות, ביטוח לאומי, נכי צה\"ל ותביעות ביטוח",
  description: 'תשובות לשאלות הנפוצות על תאונות דרכים ועבודה, ועדות רפואיות בביטוח הלאומי, נכי צה"ל, נפגעי איבה ותביעות ביטוח. חיפוש מהיר לפי נושא.',
  alternates: { canonical: "/faq" },
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function FaqPage({ searchParams }: { searchParams: SP }) {
  // Dynamic H1 by search term (standing rule); the term also opens its topic.
  const sp = await searchParams;
  const hit = pickHeadline(undefined, one(sp.kw) || one(sp.utm_term));
  const asked = one(sp.topic);
  const topic = (TOPICS.some((t) => t.key === asked) ? asked : hit ? AREA_TOPIC[hit.area.slug] : undefined) as TopicKey | undefined;
  const h1 = hit ? `שאלות ותשובות: ${hit.area.name}` : "שאלות ותשובות";
  return (
    <>
      <JsonLd data={page({
        path: "/faq", type: "FAQPage", name: "שאלות ותשובות", description: String(metadata.description), crumbs: [{ name: "שאלות ותשובות" }],
        props: { mainEntity: ALL_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      })} />
      <article className="legal faqp">
        <header className="legal-hd">
          <p className="legal-kick">{ALL_FAQ.length} שאלות ותשובות</p>
          <h1>{h1}</h1>
          <p>חפשו מילה או בחרו נושא, והתשובות יופיעו מיד. לא מצאתם? <a href={waHref("שלום, יש לי שאלה שלא מצאתי בשאלות הנפוצות")} target="_blank" rel="noopener" data-track="whatsapp" className="wa-inline">כתבו ליאיר ב-WhatsApp</a>.</p>
        </header>
        <FaqSearch items={ALL_FAQ} topics={TOPICS.map((t) => ({ key: t.key, label: t.label }))} initialTopic={topic} />
        <p className="faqp-note">המידע כללי ואינו ייעוץ משפטי. כל מקרה שונה, ולכן כדאי לבדוק את הנסיבות שלכם.</p>
      </article>
      <Closing />
    </>
  );
}
