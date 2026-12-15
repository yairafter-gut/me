"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export type MenuGroup = { label: string; href?: string; links: { href: string; label: string; hub?: boolean }[] };
type Foot = { href: string; label: string }[];

// Desktop mega menus ("תחומי עיסוק", "אזורי שירות"): opens on hover or click, closes on Escape, outside click or navigation.
export default function AreasMenu({ groups, label = "תחומי עיסוק", id = "mega-panel", foot = [{ href: "/practice-areas", label: "כל תחומי העיסוק במשרד ←" }], cols }: { groups: MenuGroup[]; label?: string; id?: string; foot?: Foot; cols?: number }) {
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
      <button type="button" className="mega-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {label} <span aria-hidden="true">▾</span>
      </button>
      <div id={id} className={`mega-panel${cols ? ` mega-c${cols}` : ""}`} hidden={!open}>
        {groups.map((g) => (
          <div key={g.label}>
            <p className="mega-h">{g.href ? <Link href={g.href}>{g.label}</Link> : g.label}</p>
            <ul>{g.links.map((l) => <li key={l.href}><Link href={l.href} className={l.hub ? "hub" : undefined}>{l.label}</Link></li>)}</ul>
          </div>
        ))}
        <p className="mega-all">{foot.map((f) => <Link key={f.href} href={f.href}>{f.label}</Link>)}</p>
      </div>
    </div>
  );
}
