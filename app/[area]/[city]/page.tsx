import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LocalView, { localMeta } from "@/components/LocalView";
import { LOCAL, localByPath } from "@/lib/local";

type P = Promise<{ area: string; city: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCAL.map((l) => l.path.split("/").filter(Boolean)).filter((s) => s.length === 2 && s[0] !== "torts").map(([area, city]) => ({ area, city }));
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const { area, city } = await params;
  const l = localByPath(`/${area}/${city}`);
  return l ? localMeta(l) : {};
}

export default async function CityPage({ params, searchParams }: { params: P; searchParams: SP }) {
  const { area, city } = await params;
  const l = localByPath(`/${area}/${city}`);
  if (!l) notFound();
  const sp = await searchParams;
  return <LocalView l={l} kw={one(sp.kw) || one(sp.utm_term)} />;
}
