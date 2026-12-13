"use client";
import { useEffect, useState } from "react";
import LeadForm, { leadSent } from "./LeadForm";

// Opens once per session: after 25s, or on exit intent (desktop). Never after a lead was sent.
export default function Popup({ area }: { area?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const seen = () => { try { return sessionStorage.getItem("ya_pop") === "1"; } catch { return false; } };
    const show = () => {
      if (seen() || leadSent()) return;
      try { sessionStorage.setItem("ya_pop", "1"); } catch {}
      setOpen(true);
    };
    const t = setTimeout(show, 25000);
    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0) show(); };
    document.addEventListener("mouseout", onLeave);
    return () => { clearTimeout(t); document.removeEventListener("mouseout", onLeave); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  if (!open) return null;
  return (
    <div className="pop-wrap" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="pop" role="dialog" aria-modal="true" aria-labelledby="pop-h">
        <button className="pop-x" onClick={() => setOpen(false)} aria-label="סגירה">×</button>
        <div className="pop-side">
          <img src="/images/about-shirt.jpg" alt='עו"ד יאיר אפטרגוט' width={120} height={180} />
        </div>
        <div>
          <p id="pop-h" className="pop-h">רגע לפני שאתם הולכים</p>
          <p className="pop-p">השאירו שם וטלפון, ויאיר יחזור אליכם לבדיקה חינם של הזכויות שלכם.</p>
          <LeadForm source="popup" area={area} title="" compact idPrefix="pop" />
        </div>
      </div>
    </div>
  );
}
