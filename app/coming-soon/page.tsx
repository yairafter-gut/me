import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE, PAUSED, telHref, waHref, mailHref } from "@/lib/site";
import { waMessage } from "@/lib/wa";
import s from "./soon.module.css";

// Shown on every URL while the site is paused (see proxy.ts). Not indexed, so the pause leaves no trace in Google.
export const metadata: Metadata = {
  title: { absolute: `${SITE.name} | ${SITE.tagline}` },
  description: "האתר החדש של המשרד יעלה בקרוב. בינתיים אפשר ליצור קשר בטלפון, בוואטסאפ או במייל.",
  robots: { index: false, follow: false },
};

const H1 = "האתר החדש יעלה בקרוב";

export default function ComingSoon() {
  if (!PAUSED) notFound();
  return (
    <section className={s.wrap}>
      <div className={s.card}>
        <img className={s.logo} src="/images/monogram.jpg" alt="" width={144} height={80} />
        <p className={s.name}>{SITE.name}</p>
        <p className={s.tag}>{SITE.tagline}</p>
        <span className={s.rule} aria-hidden />
        <h1 className={s.h1}>{H1}</h1>
        <p className={s.sub}>אנחנו משדרגים את האתר. בינתיים המשרד ממשיך לעבוד כרגיל, ואפשר לפנות אלינו ישירות לשיחת ייעוץ ללא התחייבות.</p>
        <div className={s.cta}>
          <a className={s.call} href={telHref()} data-track="call">התקשרו <span dir="ltr">{SITE.phone}</span></a>
          <a className={s.wa} href={waHref(waMessage(H1))} target="_blank" rel="noopener" data-track="whatsapp">שלחו וואטסאפ</a>
        </div>
        <a className={s.mail} href={mailHref()} data-track="email">{SITE.email}</a>
        <p className={s.addr}>{SITE.street}, {SITE.city}</p>
      </div>
    </section>
  );
}
