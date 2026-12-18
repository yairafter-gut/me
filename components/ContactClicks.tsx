"use client";
import { useEffect } from "react";
import { cityName } from "@/lib/geo";

/** City of the ad click: from this URL, or saved by LeadForm earlier in the visit. */
function clickCity() {
  const q = new URLSearchParams(location.search);
  let t: Record<string, string> = {};
  try { t = JSON.parse(sessionStorage.getItem("ya_track") || "{}"); } catch {}
  return cityName(q.get("loc_physical_ms") || t.loc_physical_ms) || cityName(q.get("loc_interest_ms") || t.loc_interest_ms) || "לא ידוע";
}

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
        window.dataLayer.push({ event, link_location: a.closest("header, footer, .pop, .fab, main section, main")?.className || location.pathname, page_path: location.pathname, lead_city: clickCity() });
        return;
      }
    };
    document.addEventListener("click", on, true);
    return () => document.removeEventListener("click", on, true);
  }, []);
  return null;
}
