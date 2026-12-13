import JsonLd from "@/components/JsonLd";
import { page } from "@/lib/schema";
import type { Metadata } from "next";
import { pickHeadline } from "@/lib/areas";
import Reviews from "@/components/Reviews";
import { Hero, Proof, AreaGrid, About, Process, Faq, Closing } from "@/components/Sections";
import { BlogDesk } from "@/components/Blog";
import Popup from "@/components/Popup";

export const metadata: Metadata = { alternates: { canonical: "/" } };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Home({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const hit = pickHeadline(undefined, one(sp.kw) || one(sp.utm_term));
  return (
    <>
      <JsonLd data={page({ path: "/", name: 'עו"ד יאיר אפטרגוט | נזקי גוף, ביטוח לאומי ונכי צה"ל | קריית אתא', description: 'עו"ד יאיר אפטרגוט: תאונות דרכים, תאונות עבודה, ביטוח לאומי, נכי צה"ל, נפגעי איבה ותביעות ביטוח. ייעוץ ראשוני ללא התחייבות.' })} />
      <Hero
        h1={hit?.h1 || "נפגעתם? נילחם על כל הזכויות והפיצוי שמגיעים לכם"}
        sub={hit?.sub || "מיצוי זכויות מול הביטוח הלאומי, משרד הביטחון וחברות הביטוח."}
        area={hit?.area}
        points={["ייעוץ ראשוני ללא התחייבות", "הוכשר בלשכה המשפטית של הביטוח הלאומי", "נכה צה\"ל, לוחם וחובש בגולני"]}
      />
      <Proof />
      <AreaGrid />
      <About />
      <Reviews />
      <Process />
      <Faq />
      <Closing />
      <BlogDesk />
      <Popup area={hit?.area?.slug} />
    </>
  );
}
