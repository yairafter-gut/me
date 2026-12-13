"use client";
import { useRef, useState } from "react";
import { REVIEWS, RATING } from "@/lib/reviews";
import { SITE } from "@/lib/site";

const Stars = ({ size = 16 }: { size?: number }) => (
  <span className="rv-stars" aria-hidden="true">
    {Array.from({ length: 5 }, (_, i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z" fill="currentColor" /></svg>
    ))}
  </span>
);

const G = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.2-4.8 3.2-8z" />
    <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
    <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8z" />
    <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
  </svg>
);

// Calm one-card-at-a-time slider, like the reference site: no autoplay, arrows, dots and swipe.
export default function Reviews() {
  const [i, setI] = useState(0);
  const n = REVIEWS.length;
  const go = (k: number) => setI((k + n) % n);
  const x0 = useRef<number | null>(null);
  return (
    <section className="band reviews" aria-labelledby="rv-h">
      <div className="rv-head">
        <h2 id="rv-h">מה הלקוחות אומרים</h2>
        <a className="rv-score" href={SITE.gbp} target="_blank" rel="noopener">
          <G /><b>{RATING.value}</b><Stars size={15} /><span>{RATING.count} ביקורות ב-Google</span>
        </a>
      </div>
      <div className="rv" role="group" aria-roledescription="קרוסלה" aria-label="ביקורות לקוחות מ-Google">
        <button className="rv-nav rv-prev" onClick={() => go(i - 1)} aria-label="לביקורת הקודמת">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <div
          className="rv-view"
          onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (x0.current === null) return;
            const dx = e.changedTouches[0].clientX - x0.current;
            if (Math.abs(dx) > 40) go(dx > 0 ? i + 1 : i - 1); // RTL: swipe right = next
            x0.current = null;
          }}
        >
          <div className="rv-track" style={{ transform: `translateX(${i * 100}%)` }} aria-live="polite">
            {REVIEWS.map((r, k) => (
              <figure key={k} className="rv-card" role="group" aria-roledescription="שקופית" aria-label={`ביקורת ${k + 1} מתוך ${n}`} aria-hidden={k !== i} inert={k !== i}>
                <div className="rv-top">
                  <span className="rv-av" aria-hidden="true">{r.initials.replace(/\./g, "")}</span>
                  <span className="rv-src"><G />ביקורת Google</span>
                  <Stars />
                </div>
                <blockquote>{r.text}</blockquote>
                <figcaption><b>{r.name || r.initials}</b><span>{r.date}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
        <button className="rv-nav rv-next" onClick={() => go(i + 1)} aria-label="לביקורת הבאה">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
      </div>
      <div className="rv-dots">
        {REVIEWS.map((_, k) => (
          <button key={k} className={k === i ? "on" : ""} onClick={() => go(k)} aria-label={`ביקורת ${k + 1}`} aria-current={k === i} />
        ))}
      </div>
      <p className="rv-foot">
        הביקורות מובאות כלשונן מפרופיל העסק ב-Google. <a href={SITE.gbp} target="_blank" rel="noopener">לכל הביקורות ולכתיבת ביקורת</a>
      </p>
    </section>
  );
}
