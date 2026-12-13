"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export type MenuGroup = { label: string; links: { href: string; label: string; hub?: boolean }[] };

// Desktop "תחומי עיסוק" mega menu: opens on hover or click, closes on Escape, outside click or navigation.
export default function AreasMenu({ groups }: { groups: MenuGroup[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const c = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", k);
    document.addEventListener("click", c);
    return () => { window.removeEventListener("keydown", k); document.removeEventListener("click", c); };
  }, [open]);
  return (
    <div className={`mega${open ? " on" : ""}`} ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" className="mega-btn" aria-expanded={open} aria-controls="mega-panel" onClick={() => setOpen(!open)}>
        תחומי עיסוק <span aria-hidden="true">▾</span>
      </button>
      <div id="mega-panel" className="mega-panel" hidden={!open}>
        {groups.map((g) => (
          <div key={g.label}>
            <p className="mega-h">{g.label}</p>
            <ul>{g.links.map((l) => <li key={l.href}><Link href={l.href} className={l.hub ? "hub" : undefined}>{l.label}</Link></li>)}</ul>
          </div>
        ))}
        <p className="mega-all"><Link href="/practice-areas">כל תחומי העיסוק במשרד ←</Link></p>
      </div>
    </div>
  );
}
