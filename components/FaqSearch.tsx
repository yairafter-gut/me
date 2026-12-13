"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import Icon from "./Icon";
import { waHref } from "@/lib/site";
import type { FaqItem } from "@/lib/faq";

type T = { key: string; label: string };
// Hebrew-friendly match: ignore niqqud, quote marks (צה"ל / צה״ל), final letters and case.
const FINAL: Record<string, string> = { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" };
const norm = (s: string) => s.toLowerCase().replace(/[֑-ׇ]/g, "").replace(/["'״׳`]/g, "").replace(/[ךםןףץ]/g, (c) => FINAL[c]).replace(/\s+/g, " ").trim();
// strip a leading ה/ו/ב/ל/מ/ש/כ prefix so "בוועדה" finds "ועדה"
const stem = (w: string) => (w.length > 3 && /^[הובלמשכ]/.test(w) ? w.slice(1) : w);

export default function FaqSearch({ items, topics, initialTopic }: { items: FaqItem[]; topics: T[]; initialTopic?: string }) {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<string | undefined>(initialTopic);
  const index = useMemo(() => items.map((f) => norm(`${f.q} ${f.a} ${f.hrefLabel || ""}`)), [items]);
  const words = norm(q).split(" ").filter(Boolean);
  const hits = items.filter((f, i) => (!topic || f.topic === topic) && words.every((w) => index[i].includes(w) || index[i].includes(stem(w))));
  const count = (k?: string) => items.filter((f, i) => (!k || f.topic === k) && words.every((w) => index[i].includes(w) || index[i].includes(stem(w)))).length;
  const shown = topic ? topics.filter((t) => t.key === topic) : topics;

  return (
    <div className="faqp-body">
      <div className="faqp-tools">
        <label className="faqp-search">
          <span className="sr-only">חיפוש בשאלות ותשובות</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); if (!q) setTopic(undefined); }} placeholder="למשל: ועדה רפואית, דמי פגיעה, מילואים" enterKeyHint="search" />
          {q && <button type="button" onClick={() => setQ("")} aria-label="ניקוי החיפוש">×</button>}
        </label>
        <div className="faqp-chips" role="group" aria-label="סינון לפי נושא">
          <button type="button" aria-pressed={!topic} onClick={() => setTopic(undefined)}>הכל <small>{count()}</small></button>
          {topics.map((t) => <button type="button" key={t.key} disabled={!count(t.key)} aria-pressed={topic === t.key} onClick={() => setTopic(topic === t.key ? undefined : t.key)}>{t.label} <small>{count(t.key)}</small></button>)}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{hits.length} תוצאות</p>
      {hits.length === 0 ? (
        <div className="faqp-empty">
          <p><b>לא מצאנו שאלה שמתאימה ל"{q}".</b> נסו מילה אחרת, או שאלו את יאיר ישירות.</p>
          <a href={waHref()} target="_blank" rel="noopener" className="btn-navy" data-track="whatsapp"><Icon name="wa" size={18} />שאלו ב-WhatsApp</a>
        </div>
      ) : shown.map((t) => {
        const list = hits.filter((f) => f.topic === t.key);
        if (!list.length) return null;
        return (
          <section key={t.key} className="faqp-group faq">
            <h2>{t.label}</h2>
            <div className="faq-list">
              {list.map((f) => (
                <details key={f.q} open={words.length > 0 && hits.length <= 3}>
                  <summary>{f.q}</summary>
                  <p>{f.a}{f.href && <> <Link href={f.href} className="faqp-link">עוד על {f.hrefLabel} ←</Link></>}</p>
                </details>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
