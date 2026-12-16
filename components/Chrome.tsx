import Link from "next/link";
import Icon from "./Icon";
import { AREAS, GROUPS, areasIn } from "@/lib/areas";
import AreasMenu, { type MenuGroup } from "./AreasMenu";
import { SITE, SOCIAL, telHref, waHref, mailHref } from "@/lib/site";
import Menu from "./Menu";
import { CookieSettings } from "./Cookies";
import MapEmbed from "./MapEmbed";

const MAIN = [{ href: "/", label: "דף הבית" }, { href: "/about", label: "אודות" }, { href: "/practice-areas", label: "תחומי עיסוק" }, { href: "/blog", label: "מאמרים" }, { href: "/faq", label: "שאלות ותשובות" }, { href: "/contact", label: "צור קשר" }];
const INFO = [{ href: "/privacy", label: "מדיניות פרטיות" }, { href: "/terms", label: "תנאי שימוש ומידע משפטי" }, { href: "/accessibility", label: "הצהרת נגישות" }];
// Grouped the way leading injury/rights firms do it: by who you claim from.
const MENU: MenuGroup[] = GROUPS.map((g) => ({
  label: g.label,
  links: areasIn(g.key).map((a) => ({ href: `/${a.slug}`, label: a.main && areasIn(g.key).some((x) => x.parent === a.slug) ? `${a.name}: כל הזכויות` : a.name, hub: !!a.main })),
}));

export function Header() {
  return (
    <div className="hdr-wrap">
      <header className="hdr">
        <Link href="/" className="brand">
          <img src="/images/monogram.jpg" alt="" width={72} height={40} />
          <span><b>{SITE.name}</b><small>{SITE.tagline}</small></span>
        </Link>
        <nav className="nav" aria-label="תחומים">
          <Link href="/about">אודות</Link>
          <AreasMenu groups={MENU} />
          <Link href="/blog">מאמרים</Link>
          <Link href="/faq">שאלות ותשובות</Link>
          <Link href="/contact">צור קשר</Link>
        </nav>
        <a className="hdr-call" href={telHref()} data-track="call" aria-label={`התקשרו ${SITE.phone}`}><Icon name="phone" size={18} /><span dir="ltr">{SITE.phone}</span></a>
        <Menu main={MAIN} groups={MENU} info={INFO} />
      </header>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="ftr">
      <div className="ftr-in">
        <div>
          <img className="ftr-logo" src="/images/logo.jpg" alt={SITE.name} width={110} height={110} />
        </div>
        <div>
          <p className="ftr-h">תחומי עיסוק</p>
          <ul>{AREAS.filter((a) => a.main || a.footer).map((a) => <li key={a.slug}><Link href={`/${a.slug}`}>{a.name}</Link></li>)}<li><Link href="/practice-areas">כל תחומי העיסוק</Link></li></ul>
        </div>
        <div id="contact" className="ftr-contact">
          <p className="ftr-h">יצירת קשר</p>
          <ul>
            <li><a href={telHref()} dir="ltr">{SITE.phone}</a></li>
            <li><a href={waHref()} target="_blank" rel="noopener">WhatsApp</a></li>
            <li><a href={mailHref()} dir="ltr">{SITE.email}</a></li>
            <li><a href={SITE.gbp} target="_blank" rel="noopener">המשרד שלנו ב{SITE.city}: {SITE.street}</a></li>
            <li><a href={SITE.gbp} target="_blank" rel="noopener">ביקורות והגעה ב-Google</a></li>
          </ul>
          <MapEmbed zoom={16} compact className="ftr-map" />
          {(
            <div className="ftr-social">
              {SOCIAL.map((s) => {
                const Tag = s.url ? "a" : "span";
                const props = s.url
                  ? { href: s.url, target: "_blank", rel: "noopener", "aria-label": `${SITE.name} ב-${s.label}` }
                  : { "aria-label": `${s.label}: בקרוב`, className: "soon" };
                return (
                <Tag key={s.key} {...props}>
                  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
                    {s.key === "facebook"
                      ? <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4a20 20 0 0 0-2.2-.1c-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" />
                      : <g fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><circle cx="17" cy="7" r=".6" fill="currentColor" /></g>}
                  </svg>
                  <span>{s.label}</span>
                </Tag>
                );
              })}
            </div>
          )}
        </div>
        <div>
          <p className="ftr-h">מידע</p>
          <ul>
            <li><Link href="/privacy">מדיניות פרטיות</Link></li>
            <li><Link href="/about">אודות המשרד</Link></li>
            <li><Link href="/practice-areas">תחומי עיסוק</Link></li>
            <li><Link href="/contact">צור קשר והגעה</Link></li>
            <li><Link href="/blog">מאמרים ומדריכים</Link></li>
            <li><Link href="/faq">שאלות ותשובות</Link></li>
            <li><Link href="/terms">תנאי שימוש ומידע משפטי</Link></li>
            <li><Link href="/accessibility">הצהרת נגישות</Link></li>
            <li><CookieSettings /></li>
          </ul>
        </div>
      </div>
      <p className="ftr-note">האמור באתר אינו מהווה ייעוץ משפטי ואינו תחליף לייעוץ אישי. © {new Date().getFullYear()} {SITE.name}</p>
    </footer>
  );
}

export function StickyBar() {
  return (
    <div className="sticky" aria-label="יצירת קשר מהירה">
      <a href={telHref()} className="s-call" data-track="call"><Icon name="phone" size={20} />התקשרו עכשיו</a>
      <a href={waHref()} className="s-wa" target="_blank" rel="noopener" data-track="whatsapp"><Icon name="wa" size={20} />WhatsApp</a>
    </div>
  );
}
