"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

declare global {
  interface Window { gtag?: (...a: unknown[]) => void }
}

const KEY = "ya_consent"; // "all" | "essential"
const GRANT = { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" };
const DENY = { ad_storage: "denied", analytics_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };

export function setConsent(v: "all" | "essential") {
  try { localStorage.setItem(KEY, v); } catch {}
  window.gtag?.("consent", "update", v === "all" ? GRANT : DENY);
  window.dataLayer?.push({ event: "consent_update", consent: v });
}

// Small glass card at the bottom. Analytics/ads cookies stay off (Consent Mode default) until "accept all".
export default function Cookies() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setShow(true); } catch { setShow(true); }
    const reopen = () => setShow(true);
    window.addEventListener("ya:cookies", reopen);
    return () => window.removeEventListener("ya:cookies", reopen);
  }, []);
  if (!show) return null;
  const pick = (v: "all" | "essential") => { setConsent(v); setShow(false); };
  return (
    <div className="ck" role="region" aria-label="הגדרות עוגיות">
      <p>אנחנו משתמשים בעוגיות חיוניות כדי שהאתר יעבוד כמו שצריך. עוגיות למדידה ולפרסום יופעלו רק באישורכם. <Link href="/privacy#cookies">פרטים נוספים</Link></p>
      <div className="ck-b">
        <button onClick={() => pick("all")} className="ck-yes">אישור הכול</button>
        <button onClick={() => pick("essential")} className="ck-no">רק חיוניות</button>
      </div>
    </div>
  );
}

export function CookieSettings() {
  return <button type="button" className="linkish" onClick={() => window.dispatchEvent(new Event("ya:cookies"))}>הגדרות עוגיות</button>;
}
