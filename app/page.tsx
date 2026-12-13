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
      <Hero
        h1={hit?.h1 || "נפגעתם? נילחם על כל הזכויות והפיצוי שמגיעים לכם"}
        sub={hit?.sub || "ייצוג נפגעי גוף ומיצוי זכויות מול הביטוח הלאומי, משרד הביטחון וחברות הביטוח. ליווי אישי של עו\"ד יאיר אפטרגוט, מהטופס הראשון ועד הפיצוי."}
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
