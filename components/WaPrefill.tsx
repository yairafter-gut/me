"use client";
import { useEffect } from "react";
import { waMessage, mailParts } from "@/lib/wa";

// One listener for the whole site: just before any wa.me or mailto: link opens, its text is set from the
// page's current H1 (see lib/wa.ts). New pages and new WhatsApp links inherit this with no code.
export default function WaPrefill() {
  useEffect(() => {
    const set = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="https://wa.me/"], a[href^="mailto:"]') as HTMLAnchorElement | null;
      if (!a) return;
      const h1 = document.querySelector("main h1, h1")?.textContent;
      if (a.href.startsWith("mailto:")) {
        const area = document.querySelector<HTMLElement>("[data-area]")?.dataset.area;
        const { subject, body } = mailParts(h1, area);
        const to = a.href.slice(7).split("?")[0];
        a.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        return;
      }
      const u = new URL(a.href);
      u.searchParams.set("text", waMessage(h1));
      a.href = u.toString();
    };
    // pointerdown/keydown run before the click opens the link; click covers anything else
    document.addEventListener("pointerdown", set, true);
    const key = (e: KeyboardEvent) => { if (e.key === "Enter") set(e); };
    document.addEventListener("keydown", key, true);
    document.addEventListener("click", set, true);
    return () => {
      document.removeEventListener("pointerdown", set, true);
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("click", set, true);
    };
  }, []);
  return null;
}
