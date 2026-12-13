import { pickHeadline } from "@/lib/areas";
import { Hero, Proof, AreaGrid, About, Process, Faq, Closing } from "@/components/Sections";
import Popup from "@/components/Popup";
import { BlogDesk } from "@/components/Blog";

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Home({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const hit = pickHeadline(undefined, one(sp.kw) || one(sp.utm_term));
  return (
    <>
      <Hero
        h1={hit?.h1 || "נפגעתם? מגיע לכם פיצוי מלא, ואנחנו נדאג שתקבלו אותו"}
        sub={hit?.sub || "ייצוג נפגעי גוף ומיצוי זכויות מול הביטוח הלאומי, משרד הביטחון וחברות הביטוח. ליווי אישי של עו\"ד יאיר אפטרגוט, מהטופס הראשון ועד הפיצוי."}
        area={hit?.area}
        points={["ייעוץ ראשוני ללא עלות", "הוכשר בלשכה המשפטית של הביטוח הלאומי", "נכה צה\"ל, לוחם וחובש בגולני"]}
      />
      <Proof />
      <AreaGrid />
      <About />
      <Process />
      <Faq />
      <Closing />
      <BlogDesk />
      <Popup area={hit?.area?.slug} />
    </>
  );
}
