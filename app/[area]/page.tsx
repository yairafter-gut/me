import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREAS, areaBySlug, pickHeadline } from "@/lib/areas";
import { Hero, Proof, AreaGrid, About, Process, Faq, Closing, Rights, Tracks } from "@/components/Sections";
import Popup from "@/components/Popup";

type P = Promise<{ area: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function generateStaticParams() {
  return AREAS.map((a) => ({ area: a.slug }));
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const a = areaBySlug((await params).area);
  return a ? { title: `עורך דין ${a.name}`, description: `${a.h1}. ${a.sub}`, alternates: { canonical: `/${a.slug}` } } : {};
}

export default async function AreaPage({ params, searchParams }: { params: P; searchParams: SP }) {
  const area = areaBySlug((await params).area);
  if (!area) notFound();
  const sp = await searchParams;
  const hit = pickHeadline(area, one(sp.kw) || one(sp.utm_term))!;
  return (
    <>
      <Hero h1={hit.h1} sub={hit.sub} area={area} points={area.points} />
      <Proof />
      <Tracks area={area} />
      <Rights area={area} />
      <About short />
      <Process />
      <Faq items={area.faq} />
      <AreaGrid exclude={area.slug} />
      <Closing area={area} />
      <Popup area={area.slug} />
    </>
  );
}
