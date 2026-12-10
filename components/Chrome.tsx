import Link from "next/link";
import Icon from "./Icon";
import { AREAS } from "@/lib/areas";
import { SITE, telHref, waHref } from "@/lib/site";

export function Header() {
  return (
    <header className="hdr">
      <Link href="/" className="brand" aria-label="דף הבית">
        <img src="/images/monogram.jpg" alt="" width={72} height={40} />
        <span><b>{SITE.name}</b><small>{SITE.tagline} · {SITE.city}</small></span>
      </Link>
      <nav className="nav" aria-label="תחומים">
        {AREAS.slice(0, 4).map((a) => <Link key={a.slug} href={`/${a.slug}`}>{a.name}</Link>)}
        <Link href="/#about">אודות</Link>
      </nav>
      <a className="hdr-call" href={telHref()}><Icon name="phone" size={18} /><span dir="ltr">{SITE.phone}</span></a>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="ftr">
      <div className="ftr-in">
        <div>
          <img src="/images/logo.jpg" alt={SITE.name} width={110} height={110} />
        </div>
        <div>
          <p className="ftr-h">תחומי התמחות</p>
          <ul>{AREAS.map((a) => <li key={a.slug}><Link href={`/${a.slug}`}>{a.name}</Link></li>)}</ul>
        </div>
        <div>
          <p className="ftr-h">יצירת קשר</p>
          <ul>
            <li><a href={telHref()} dir="ltr">{SITE.phone}</a></li>
            <li><a href={waHref()} target="_blank" rel="noopener">WhatsApp</a></li>
            <li>משרד ב{SITE.city}</li>
          </ul>
        </div>
        <div>
          <p className="ftr-h">מידע</p>
          <ul>
            <li><Link href="/privacy">מדיניות פרטיות</Link></li>
            <li><Link href="/accessibility">הצהרת נגישות</Link></li>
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
