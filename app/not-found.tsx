import Link from "next/link";
import type { Metadata } from "next";
import PageIcon from "@/components/PageIcon";
import { AreaGrid } from "@/components/Sections";

// 404: keeps the visitor on the site with links to every practice area. Never indexed.
export const metadata: Metadata = { title: { absolute: 'העמוד לא נמצא | עו"ד יאיר אפטרגוט' }, robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <>
      <article className="legal">
        <header className="legal-hd">
          <PageIcon name="gavel" />
          <p className="legal-kick">שגיאה 404</p>
          <h1>העמוד שחיפשתם לא נמצא.</h1>
          <p>ייתכן שהקישור השתנה. אפשר לחזור <Link href="/">לדף הבית</Link>, <Link href="/contact">ליצור קשר</Link> או לבחור תחום:</p>
        </header>
      </article>
      <AreaGrid title="תחומי העיסוק של המשרד" />
    </>
  );
}
