"use client";
import { useEffect, useState } from "react";
import { MAP_EMBED, SITE } from "@/lib/site";

// Google Maps sets its own cookies, so the map loads only after "accept all" cookies or a click.
export default function MapEmbed({ zoom = 16, className = "", compact = false }: { zoom?: number; className?: string; compact?: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem("ya_consent") === "all") setOn(true); } catch {}
  }, []);
  return (
    <div className={`ct-map ${className}`.trim()}>
      {on ? (
        <iframe src={MAP_EMBED.replace("&z=16", `&z=${zoom}`)} title={`מפת הגעה למשרד: ${SITE.street}, ${SITE.city}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <div className="ct-map-off">
          {compact ? <p><b>{SITE.street}, {SITE.city}</b></p> : <p><b>{SITE.street}, {SITE.city}</b>המפה נטענת מ-Google ומשתמשת בעוגיות שלהם.</p>}
          <button type="button" className="btn-gold" onClick={() => setOn(true)}>הצגת המפה</button>
          {!compact && <a href={SITE.gbp} target="_blank" rel="noopener">או פתחו ב-Google Maps</a>}
        </div>
      )}
    </div>
  );
}
