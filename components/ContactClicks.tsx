"use client";
import { useEffect } from "react";

// One listener for the whole site: every phone, WhatsApp or email link click is sent to GTM as its own
// dataLayer event (click_call / click_whatsapp / click_email), so each one can be a Google Ads conversion.
// New links anywhere on the site are covered with no code.
const TYPES: [string, string][] = [['a[href^="tel:"]', "click_call"], ['a[href^="https://wa.me/"]', "click_whatsapp"], ['a[href^="mailto:"]', "click_email"]];

export default function ContactClicks() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const t = e.target as Element | null;
      for (const [sel, event] of TYPES) {
        const a = t?.closest?.(sel) as HTMLAnchorElement | null;
        if (!a) continue;
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event, link_location: a.closest("header, footer, .pop, .fab, main section, main")?.className || location.pathname, page_path: location.pathname });
        return;
      }
    };
    document.addEventListener("click", on, true);
    return () => document.removeEventListener("click", on, true);
  }, []);
  return null;
}
