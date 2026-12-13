"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Accessibility menu (IS 5568 helper). Every option is a class on <html>, saved in localStorage.
type Opt = { key: string; label: string };
const TOGGLES: Opt[] = [
  { key: "contrast", label: "ניגודיות גבוהה" },
  { key: "invert", label: "ניגודיות הפוכה" },
  { key: "gray", label: "גווני אפור" },
  { key: "links", label: "הדגשת קישורים" },
  { key: "headings", label: "הדגשת כותרות" },
  { key: "readable", label: "גופן קריא" },
  { key: "spacing", label: "ריווח טקסט" },
  { key: "cursor", label: "סמן עכבר גדול" },
  { key: "focus", label: "מסגרת מיקוד בולטת" },
  { key: "still", label: "עצירת אנימציות" },
  { key: "noimg", label: "הסתרת תמונות" },
];
const KEY = "ya_a11y";
type State = { size: number; on: string[] };
const EMPTY: State = { size: 0, on: [] };

function apply(s: State) {
  const h = document.documentElement;
  TOGGLES.forEach((t) => h.classList.toggle(`a11y-${t.key}`, s.on.includes(t.key)));
  h.style.setProperty("--a11y-zoom", String(1 + s.size * 0.125));
  h.classList.toggle("a11y-size", s.size !== 0);
}

export default function A11y() {
  const [open, setOpen] = useState(false);
  const [s, setS] = useState<State>(EMPTY);
  const panel = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v) { setS(v); apply(v); } } catch {}
  }, []);
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("button")?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const save = (n: State) => { setS(n); apply(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const toggle = (key: string) => save({ ...s, on: s.on.includes(key) ? s.on.filter((x) => x !== key) : [...s.on.filter((x) => !(key === "contrast" && x === "invert") && !(key === "invert" && x === "contrast")), key] });
  const size = (d: number) => save({ ...s, size: d === 0 ? 0 : Math.max(-1, Math.min(4, s.size + d)) });

  return (
    <>
      <button ref={btn} className="a11y-btn" aria-expanded={open} aria-controls="a11y-panel" aria-label="תפריט נגישות" onClick={() => setOpen(!open)}>
        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="4" r="2" /><path d="M19 8.5c-2.3.6-4.6.9-7 .9s-4.7-.3-7-.9l-.5 1.9c2 .5 4 .8 6 .9V14l-2.2 7.3 1.9.6L12 16l1.8 5.8 1.9-.6L13.5 14v-2.7c2-.1 4-.4 6-.9z" /></svg>
      </button>
      {open && (
        <div id="a11y-panel" ref={panel} className="a11y-panel" role="dialog" aria-modal="false" aria-labelledby="a11y-h">
          <div className="a11y-top">
            <p id="a11y-h">התאמות נגישות</p>
            <button className="a11y-x" onClick={() => { setOpen(false); btn.current?.focus(); }} aria-label="סגירת תפריט נגישות">×</button>
          </div>
          <div className="a11y-size-row" role="group" aria-label="גודל טקסט">
            <button onClick={() => size(1)} aria-label="הגדלת טקסט">א+</button>
            <span aria-live="polite">גודל טקסט {Math.round(100 + s.size * 12.5)}%</span>
            <button onClick={() => size(-1)} aria-label="הקטנת טקסט">א−</button>
          </div>
          <div className="a11y-grid">
            {TOGGLES.map((t) => (
              <button key={t.key} aria-pressed={s.on.includes(t.key)} onClick={() => toggle(t.key)}>{t.label}</button>
            ))}
          </div>
          <button className="a11y-reset" onClick={() => save(EMPTY)}>איפוס הגדרות</button>
          <Link href="/accessibility" className="a11y-link" onClick={() => setOpen(false)}>הצהרת נגישות</Link>
        </div>
      )}
    </>
  );
}
