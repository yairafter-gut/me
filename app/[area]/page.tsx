import JsonLd from "@/components/JsonLd";
import { page, service, serviceId } from "@/lib/schema";
import type { Metadata } from "next";
import { meta, SEO } from "@/lib/seo";
import { notFound } from "next/navigation";
import { AREAS, areaBySlug, pickHeadline, childrenOf } from "@/lib/areas";
import Reviews from "@/components/Reviews";
import { Hero, Proof, AreaGrid, About, Process, Faq, Closing, Rights, Tracks } from "@/components/Sections";
import Popup from "@/components/Popup";
import LocalArea from "@/components/LocalArea";

type P = Promise<{ area: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function generateStaticParams() {
  return AREAS.map((a) => ({ area: a.slug }));
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const a = areaBySlug((await params).area);
  if (!a) return {};
  const path = `/${a.slug}`;
  return meta({ path, ...(SEO[path] || { title: `עורך דין ${a.name} | עו"ד יאיר אפטרגוט`, description: a.sub }) });
}

export default async function AreaPage({ params, searchParams }: { params: P; searchParams: SP }) {
  const area = areaBySlug((await params).area);
  if (!area) notFound();
  const sp = await searchParams;
  const hit = pickHeadline(area, one(sp.kw) || one(sp.utm_term))!;
  // Hub pages list their sub-areas; a sub-area links to its hub and its siblings.
  const hub = area.parent ? areaBySlug(area.parent) : area;
  const family = hub ? [hub, ...childrenOf(hub.slug)].filter((a) => a.slug !== area.slug) : [];
  return (
    <>
      <JsonLd data={page({ path: `/${area.slug}`, name: SEO[`/${area.slug}`]?.title || `עורך דין ${area.name}`, description: SEO[`/${area.slug}`]?.description || area.sub, crumbs: [...(area.parent && hub ? [{ name: hub.name, path: `/${hub.slug}` }] : []), { name: area.name }], about: { "@id": serviceId(area) }, extra: [service(area)] })} />
      <Hero h1={hit.h1} sub={hit.sub} area={area} points={area.points} />
      <Proof />
      <Tracks area={area} />
      <Rights area={area} />
      <AreaGrid items={family} title={area.parent ? `עוד בתחום ${hub!.name}` : `${area.name}: במה אנחנו מטפלים`} />
      <About short alt={`עו"ד יאיר אפטרגוט, עורך דין ${area.name} בקריית אתא`} />
      <Reviews />
      <Process />
      <Faq items={area.faq} area={area.slug} />
      <AreaGrid exclude={hub?.slug || area.slug} />
      <LocalArea area={area} />
      <Closing area={area} />
      <Popup area={area.slug} />
    </>
  );
}
