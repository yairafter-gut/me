"use client";
import { useEffect, useState } from "react";
import { normPhone, PHONE_ERR } from "@/lib/phone";
import { cityName } from "@/lib/geo";

declare global {
  interface Window { dataLayer?: Record<string, unknown>[] }
}

type Props = { source: string; area?: string; title?: string; compact?: boolean; idPrefix?: string };

function tracking() {
  if (typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  const keep = ["kw", "utm_term", "utm_source", "utm_medium", "utm_campaign", "gclid", "gbraid", "wbraid", "loc_physical_ms", "loc_interest_ms"];
  const out: Record<string, string> = {};
  keep.forEach((k) => { const v = q.get(k); if (v) out[k] = v.slice(0, 200); });
  try {
    const saved = JSON.parse(sessionStorage.getItem("ya_track") || "{}");
    Object.assign(saved, out);
    sessionStorage.setItem("ya_track", JSON.stringify(saved));
    return saved;
  } catch { return out; }
}

/** Office hours, Israel time (verified GBP): Sun-Thu 09-19, Fri 09-12. */
function openNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", weekday: "short", hour: "numeric", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  const h = Number(p.hour);
  if (["Sun", "Mon", "Tue", "Wed", "Thu"].includes(p.weekday)) return h >= 9 && h < 19;
  if (p.weekday === "Fri") return h >= 9 && h < 12;
  return false;
}

const NAME_ERR = "נא למלא שם";

export const leadSent = () => { try { return localStorage.getItem("ya_lead") === "1"; } catch { return false; } };

export default function LeadForm({ source, area, title = "ייעוץ ראשוני ללא התחייבות", compact, idPrefix = "lf" }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const [telErr, setTelErr] = useState("");
  const [shownAt] = useState(() => Date.now());
  useEffect(() => { tracking(); }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const intl = normPhone(String(fd.get("tel") || ""));
    if (!intl) { setTelErr(PHONE_ERR); (e.currentTarget.elements.namedItem("tel") as HTMLInputElement | null)?.focus(); }
    if (name.length < 2) return setErr(NAME_ERR);
    if (!intl) return setErr("");
    const phone = "0" + intl.slice(3);
    setErr(""); setTelErr(""); setState("sending");
    try {
      const track = tracking();
      const city = cityName(track.loc_physical_ms) || cityName(track.loc_interest_ms) || "לא ידוע";
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, area, source, page: location.pathname, website: fd.get("website"), ...track, t: Date.now() - shownAt }),
      });
      if (!res.ok) throw new Error();
      setState("done");
      try { localStorage.setItem("ya_lead", "1"); } catch {}
      window.dataLayer = window.dataLayer || [];
      // GTM: trigger "generate_lead" → GA4 event + Google Ads conversion (Enhanced Conversions reads user_data.phone_number).
      // lead_city: the city of the ad click (lib/geo.ts), for a GA4 custom dimension.
      window.dataLayer.push({ event: "generate_lead", lead_source: source, lead_area: area || "general", lead_city: city, user_data: { phone_number: phone.replace(/^0/, "+972") } });
    } catch {
      setState("error"); setErr("משהו השתבש. אפשר להתקשר אלינו או לשלוח הודעת WhatsApp.");
    }
  }

  if (state === "done")
    return (
      <div className="lead done" role="status">
        <strong>תודה, קיבלנו!</strong>
        <p>{openNow() ? "עו\"ד יאיר אפטרגוט יחזור אליכם תוך מספר דקות." : "עו\"ד יאיר אפטרגוט יחזור אליכם מיד עם פתיחת המשרד בשעות המשרד הרגילות."}</p>
      </div>
    );

  return (
    <form className={`lead${compact ? " compact" : ""}`} onSubmit={onSubmit} noValidate>
      <p className="lead-t">{title}</p>
      <label htmlFor={`${idPrefix}-name`}>שם</label>
      <input id={`${idPrefix}-name`} name="name" type="text" autoComplete="name" required aria-invalid={err === NAME_ERR ? true : undefined} />
      <label htmlFor={`${idPrefix}-tel`}>טלפון</label>
      <input id={`${idPrefix}-tel`} name="tel" type="tel" inputMode="tel" autoComplete="tel" required dir="ltr"
        aria-invalid={telErr ? true : undefined} aria-describedby={telErr ? `${idPrefix}-tel-err` : undefined}
        onBlur={(e) => setTelErr(e.currentTarget.value.trim() && !normPhone(e.currentTarget.value) ? PHONE_ERR : "")}
        onInput={(e) => { if (telErr && normPhone(e.currentTarget.value)) setTelErr(""); }} />
      {telErr && <p id={`${idPrefix}-tel-err`} className="err field-err" role="alert">{telErr}</p>}
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {/* Privacy Protection Law s.11 notice. A pre-ticked box is not valid consent, so the notice replaces it. */}
      <p className="consent">הפרטים ישמשו רק כדי לחזור אליכם בטלפון, ב-WhatsApp או ב-SMS בנוגע לפנייה, ולא לפרסום. <a href="/privacy">מדיניות הפרטיות</a></p>
      {err && <p className="err" role="alert">{err}</p>}
      <button type="submit" disabled={state === "sending"}>{state === "sending" ? "שולח..." : "חזרו אליי לייעוץ"}</button>
    </form>
  );
}
