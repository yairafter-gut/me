"use client";
import { useEffect, useRef, useState } from "react";
import LeadForm, { leadSent } from "./LeadForm";
import { AREAS } from "@/lib/areas";

// Consultation popup: name + phone. The area-picking step is switched off for now (ASK_AREA);
// set it to true to bring back the two-step flow (pick the area, then name + phone).
const ASK_AREA = false;
// Opens once per session, after 20s or on exit intent (desktop). Never after a lead was sent.
// Easy to dismiss: ×, Esc, click outside. Focus is trapped while open and restored on close.
export default function Popup({ area }: { area?: string }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<string | undefined>(area);
  const [step, setStep] = useState<1 | 2>(area || !ASK_AREA ? 2 : 1);
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const seen = () => { try { return sessionStorage.getItem("ya_pop") === "1"; } catch { return false; } };
    const show = () => {
      if (seen() || leadSent() || document.querySelector(".lead.done")) return;
      try { sessionStorage.setItem("ya_pop", "1"); } catch {}
      back.current = document.activeElement as HTMLElement;
      setOpen(true);
    };
    const t = setTimeout(show, 20000);
    const onLeave = (e: MouseEvent) => { if (!e.relatedTarget && e.clientY <= 0) show(); };
    // opened on request by a "consultation" button (ConsultButton): always opens, even after the timed one
    const onAsk = (e: Event) => {
      const a = (e as CustomEvent<string | undefined>).detail || area;
      try { sessionStorage.setItem("ya_pop", "1"); } catch {}
      back.current = document.activeElement as HTMLElement;
      setPick(a); setStep(a || !ASK_AREA ? 2 : 1); setOpen(true);
    };
    (window as unknown as { __yaPop?: boolean }).__yaPop = true;
    document.addEventListener("mouseout", onLeave);
    window.addEventListener("ya:consult", onAsk);
    return () => { clearTimeout(t); document.removeEventListener("mouseout", onLeave); window.removeEventListener("ya:consult", onAsk); (window as unknown as { __yaPop?: boolean }).__yaPop = false; };
  }, [area]);

  useEffect(() => {
    if (!open) return;
    box.current?.querySelector<HTMLElement>(".pop-bd input, .pop-bd button")?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll<HTMLElement>("button, input, a[href]")].filter((x) => !x.hasAttribute("disabled"));
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, step]);

  function close() { setOpen(false); back.current?.focus?.(); }

  if (!open) return null;
  return (
    <div className="pop-wrap" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="pop" role="dialog" aria-modal="true" aria-labelledby="pop-h" ref={box}>
        <div className="pop-hd">
          <button className="pop-x" onClick={close} aria-label="סגירה">×</button>
          <img src="/images/monogram.jpg" alt="" width={72} height={40} />
          <p id="pop-h">בדקו עכשיו אילו זכויות מגיעות לכם</p>
        </div>
        <div className="pop-bd">
          {step === 1 ? (
            <fieldset className="pop-areas">
              <legend>באיזה תחום נוכל לעזור לכם?</legend>
              {[...AREAS.map((a) => ({ slug: a.slug, name: a.name })), { slug: "", name: "תחום אחר" }].map((a) => (
                <label key={a.slug || "other"}>
                  <input type="radio" name="pop-area" value={a.slug} onChange={() => { setPick(a.slug || undefined); setStep(2); }} />
                  <span>{a.name}</span>
                </label>
              ))}
            </fieldset>
          ) : (
            <>
              {!area && ASK_AREA && <button type="button" className="pop-back" onClick={() => setStep(1)}>→ חזרה לבחירת תחום</button>}
              <LeadForm source="popup" area={pick} title="השאירו שם וטלפון, ויאיר יחזור אליכם מייד" compact idPrefix="pop" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
