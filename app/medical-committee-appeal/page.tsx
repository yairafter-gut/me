import type { Metadata } from "next";
import LocalView, { localMeta } from "@/components/LocalView";
import { localByPath } from "@/lib/local";

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const l = localByPath("/medical-committee-appeal")!;

export const metadata: Metadata = localMeta(l);

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return <LocalView l={l} kw={one(sp.kw) || one(sp.utm_term)} />;
}
