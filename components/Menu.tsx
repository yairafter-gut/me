"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import type { MenuGroup } from "./AreasMenu";

type L = { href: string; label: string };

// Mobile/tablet menu: a round button in the floating header opens a full-width glass panel.
export default function Menu({ main, groups, cities, info }: { main: L[]; groups: MenuGroup[]; cities: MenuGroup[]; info: L[] }) {
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState(0);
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
        <nav aria-label="תפריט ראשי" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          <ul className="mnav-main">{main.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
          {groups.map((g) => (
            <div key={g.label}>
              <p className="mnav-h">{g.label}</p>
              <ul className="mnav-areas">{g.links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
            </div>
          ))}
          {cities.length > 0 && <div>
            <p className="mnav-h">אזורי שירות</p>
            <div className="mnav-chips" role="group" aria-label="בחירת עיר">
              {cities.map((c, i) => <button key={c.label} type="button" aria-pressed={i === city} onClick={() => setCity(i)}>{c.label}</button>)}
            </div>
            <ul className="mnav-areas">{cities[city]?.links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
          </div>}
          <ul className="mnav-info">{info.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
        </nav>
      </div>
    </>
  );
}
