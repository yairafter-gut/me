"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type L = { href: string; label: string };

// Mobile/tablet menu: a round button in the floating header opens a full-width glass panel.
export default function Menu({ main, areas, info }: { main: L[]; areas: L[]; info: L[] }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  return (
    <>
      <button className="burger" aria-expanded={open} aria-controls="mnav" aria-label={open ? "סגירת תפריט" : "פתיחת תפריט"} onClick={() => setOpen(!open)}>
        <span /><span /><span />
      </button>
      <div id="mnav" className={`mnav${open ? " on" : ""}`} hidden={!open}>
        <nav aria-label="תפריט ראשי">
          <ul className="mnav-main">{main.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
          <p className="mnav-h">תחומי התמחות</p>
          <ul className="mnav-areas">{areas.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
          <ul className="mnav-info">{info.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
        </nav>
      </div>
    </>
  );
}
