"use client";
import { useEffect, useState } from "react";

declare global {
  interface Window { dataLayer?: Record<string, unknown>[] }
}

type Props = { source: string; area?: string; title?: string; compact?: boolean; idPrefix?: string };

function tracking() {
  if (typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  const keep = ["kw", "utm_term", "utm_source", "utm_medium", "utm_campaign", "gclid", "gbraid", "wbraid"];
  const out: Record<string, string> = {};
  keep.forEach((k) => { const v = q.get(k); if (v) out[k] = v.slice(0, 200); });
  try {
    const saved = JSON.parse(sessionStorage.getItem("ya_track") || "{}");
    Object.assign(saved, out);
    sessionStorage.setItem("ya_track", JSON.stringify(saved));
    return saved;
  } catch { return out; }
}

export const leadSent = () => { try { return localStorage.getItem("ya_lead") === "1"; } catch { return false; } };

export default function LeadForm({ source, area, title = "ייעוץ ראשוני ללא התחייבות", compact, idPrefix = "lf" }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  useEffect(() => { tracking(); }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("tel") || "").replace(/[^\d+]/g, "");
    if (name.length < 2) return setErr("נא למלא שם");
    if (!/^(\+?972|0)5\d{8}$|^(\+?972|0)[2-9]\d{7}$/.test(phone)) return setErr("נא למלא מספר טלפון תקין");
    if (!fd.get("consent")) return setErr("נא לאשר את יצירת הקשר");
    setErr(""); setState("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, area, source, page: location.pathname, website: fd.get("website"), ...tracking() }),
      });
      if (!res.ok) throw new Error();
      setState("done");
      try { localStorage.setItem("ya_lead", "1"); } catch {}
      window.dataLayer = window.dataLayer || [];
      // GTM: trigger "generate_lead" → GA4 event + Google Ads conversion (Enhanced Conversions reads user_data.phone_number)
      window.dataLayer.push({ event: "generate_lead", lead_source: source, lead_area: area || "general", user_data: { phone_number: phone.replace(/^0/, "+972") } });
    } catch {
      setState("error"); setErr("משהו השתבש. אפשר להתקשר אלינו או לשלוח הודעת WhatsApp.");
    }
  }

  if (state === "done")
    return (
      <div className="lead done" role="status">
        <strong>תודה, קיבלנו!</strong>
        <p>עו"ד יאיר אפטרגוט יחזור אליכם בהקדם. שלחנו לכם גם הודעת אישור ל-WhatsApp.</p>
      </div>
    );

  return (
    <form className={`lead${compact ? " compact" : ""}`} onSubmit={onSubmit} noValidate>
      <p className="lead-t">{title}</p>
      <label htmlFor={`${idPrefix}-name`}>שם מלא</label>
      <input id={`${idPrefix}-name`} name="name" type="text" autoComplete="name" required placeholder="השם שלכם" />
      <label htmlFor={`${idPrefix}-tel`}>טלפון</label>
      <input id={`${idPrefix}-tel`} name="tel" type="tel" inputMode="tel" autoComplete="tel" required placeholder="050-0000000" dir="ltr" />
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="consent" htmlFor={`${idPrefix}-consent`}>
        <input id={`${idPrefix}-consent`} name="consent" type="checkbox" defaultChecked />
        <span>אני מאשר/ת שיחזרו אליי בטלפון וב-WhatsApp בנוגע לפנייה, בהתאם ל<a href="/privacy">מדיניות הפרטיות</a></span>
      </label>
      {err && <p className="err" role="alert">{err}</p>}
      <button type="submit" disabled={state === "sending"}>{state === "sending" ? "שולח..." : "חזרו אליי לייעוץ חינם"}</button>
    </form>
  );
}
