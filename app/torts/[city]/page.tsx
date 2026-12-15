import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LocalView, { localMeta } from "@/components/LocalView";
import { LOCAL, localByPath } from "@/lib/local";

type P = Promise<{ city: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCAL.filter((l) => l.path.startsWith("/torts/")).map((l) => ({ city: l.path.split("/")[2] }));
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const l = localByPath(`/torts/${(await params).city}`);
  return l ? localMeta(l) : {};
}

export default async function TortsCity({ params, searchParams }: { params: P; searchParams: SP }) {
  const l = localByPath(`/torts/${(await params).city}`);
  if (!l) notFound();
  const sp = await searchParams;
  return <LocalView l={l} kw={one(sp.kw) || one(sp.utm_term)} />;
}
