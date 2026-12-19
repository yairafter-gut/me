import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { meta, SEO } from "@/lib/seo";
import { AREAS, areaBySlug, pickHeadline } from "@/lib/areas";
import Reviews from "@/components/Reviews";
import Popup from "@/components/Popup";
import { Hero, Rights, Closing } from "@/components/Sections";
import { locationLine } from "@/lib/geo";
import { LpForm, LpAbout, LpFaq } from "@/components/Lp";

// Ad landing pages: the Final URL of the Google Ads campaigns.
// Same content and dynamic H1 as /[area], but short, with no menu and no links out. Not indexed:
// the full /[area] pages stay the organic pages.
type P = Promise<{ area: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;
// Trial of the "wow" effects (gold underline on the searched words + live open-now badge), one page first.
const WOW = new Set(["road-accidents"]);
// Short hero sub-line for ad traffic (a few words read in seconds); others keep the area's full sub.
const LP_SUB: Record<string, string> = { "road-accidents": "פיצוי מחברת הביטוח ומהביטוח הלאומי, במקביל." };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function generateStaticParams() {
  return AREAS.map((a) => ({ area: a.slug }));
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const a = areaBySlug((await params).area);
  if (!a) return {};
  const s = SEO[`/${a.slug}`];
  return meta({ path: `/lp/${a.slug}`, title: s?.title || `עורך דין ${a.name} | עו"ד יאיר אפטרגוט`, description: s?.description || a.sub, noindex: true });
}

export default async function LandingPage({ params, searchParams }: { params: P; searchParams: SP }) {
  const area = areaBySlug((await params).area);
  if (!area) notFound();
  const sp = await searchParams;
  const hit = pickHeadline(area, one(sp.kw) || one(sp.utm_term))!;
  return (
    <>
      <Hero h1={hit.h1} loc={locationLine(one(sp.loc_i), one(sp.loc_p))} sub={LP_SUB[area.slug] && hit.sub === area.sub ? LP_SUB[area.slug] : hit.sub} area={area} points={area.points.slice(0, 3)} rating {...(WOW.has(area.slug) ? { mark: hit.mark, openBadge: true } : {})} />
      <LpForm area={area} />
      <Rights area={area} />
      <Reviews />
      <LpAbout area={area} />
      <LpFaq items={area.faq.slice(0, 5)} />
      <Closing area={area} />
      <Popup area={area.slug} />
    </>
  );
}
