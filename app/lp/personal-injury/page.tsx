import type { Metadata } from "next";
import { meta } from "@/lib/seo";
import { pickHeadline } from "@/lib/areas";
import { PI } from "@/lib/personal-injury";
import Reviews from "@/components/Reviews";
import Popup from "@/components/Popup";
import LpPick from "@/components/LpPick";
import { Hero, Rights, Closing } from "@/components/Sections";
import { LpAbout, LpFaq } from "@/components/Lp";

// Ad landing page for the broad "נזקי גוף" ad group: same layout as /lp/[area], with an injury-type
// picker next to the first form. Not indexed and not in the sitemap.
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export const metadata: Metadata = meta({
  path: "/lp/personal-injury",
  title: 'עורך דין נזקי גוף בקריות ובחיפה | עו"ד יאיר אפטרגוט',
  description: PI.sub,
  noindex: true,
});

export default async function PersonalInjuryLanding({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const hit = pickHeadline(PI, one(sp.kw) || one(sp.utm_term))!;
  return (
    <>
      <Hero h1={hit.h1} sub={hit.sub} area={PI} points={PI.points} rating />
      <LpPick />
      <Rights area={PI} />
      <Reviews />
      <LpAbout area={PI} />
      <LpFaq items={PI.faq} />
      <Closing />
      <Popup />
    </>
  );
}
