"use client";
import { usePathname } from "next/navigation";

// Ad landing pages (/lp/...) get a stripped header and footer: no menu, no links out.
// Everything else keeps the full site chrome.
export const isLp = (p: string | null) => !!p && p.startsWith("/lp/");

export default function LpSwitch({ lp, children }: { lp: React.ReactNode; children: React.ReactNode }) {
  return <>{isLp(usePathname()) ? lp : children}</>;
}
