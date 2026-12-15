"use client";
import { useEffect, useRef, useState } from "react";
import { normPhone, PHONE_ERR } from "@/lib/phone";
import { TOPICS, TZ, SLOT_MIN, timeLabel, whenLabel, type Channel, type Day, type TopicKey } from "@/lib/booking";
import { telHref, waHref, SITE } from "@/lib/site";
import Icon from "@/components/Icon";

// Three steps on one screen: day → time → name and phone. Everything in Hebrew, nothing leaves the site.

const dayName = (iso: string) => new Intl.DateTimeFormat("he-IL", { timeZone: TZ, weekday: "long" }).format(new Date(iso));
const dayDate = (iso: string) => new Intl.DateTimeFormat("he-IL", { timeZone: TZ, day: "numeric", month: "numeric" }).format(new Date(iso));
const todayKey = (offset = 0) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(Date.now() + offset * 86_400_000));

function tracking() {
  try { return JSON.parse(sessionStorage.getItem("ya_track") || "{}"); } catch { return {}; }
}

/** "Add to my calendar" link for the visitor (Google Calendar template, opens in a new tab). */
function gcalLink(start: string, end: string, channel: Channel, zoom: string) {
  const f = (s: string) => s.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: 'שיחה עם עו"ד יאיר אפטרגוט',
    dates: `${f(start)}/${f(end)}`,
    details: channel === "zoom" ? (zoom ? `שיחת זום: ${zoom}` : "שיחת זום. הקישור יישלח לפני השיחה.") : `יאיר יתקשר אליכם. טלפון המשרד: ${SITE.phone}`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

type Done = { when: string; start: string; end: string; channel: Channel; zoom: string };

export default function Booker() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [channel, setChannel] = useState<Channel>("phone");
  const [topic, setTopic] = useState<TopicKey | "">("");
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [err, setErr] = useState("");
  const [telErr, setTelErr] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [shownAt] = useState(() => Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const timesRef = useRef<HTMLDivElement>(null);

  async function load(keepDay?: string) {
    try {
      const r = await fetch("/api/book", { cache: "no-store" });
      if (!r.ok) throw new Error();
      const j: { days: Day[] } = await r.json();
      setDays(j.days);
      setDay(keepDay && j.days.some((d) => d.date === keepDay) ? keepDay : j.days[0]?.date || "");
    } catch { setLoadErr(true); }
  }
  useEffect(() => { load(); }, []);

  const pickSlot = (s: string) => {
    setSlot(s); setErr("");
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };
  const pickDay = (d: string) => {
    setDay(d); setSlot("");
    requestAnimationFrame(() => timesRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const intl = normPhone(String(fd.get("tel") || ""));
    if (!intl) setTelErr(PHONE_ERR);
    if (name.length < 2) return setErr("נא למלא שם");
    if (!intl) { setErr(""); (e.currentTarget.elements.namedItem("tel") as HTMLInputElement | null)?.focus(); return; }
    const phone = "0" + intl.slice(3);
    setErr(""); setTelErr(""); setState("sending");
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, start: slot, channel, topic, website: fd.get("website"), ...tracking(), t: Date.now() - shownAt }),
      });
      if (res.status === 409) {
        setState("idle"); setSlot("");
        setErr("השעה הזו נתפסה הרגע. בחרו בבקשה שעה אחרת.");
        return load(day);
      }
      if (res.status === 429) throw new Error("limit");
      if (!res.ok) throw new Error();
      const j = await res.json();
      setDone({ when: j.when || whenLabel(slot), start: j.start || slot, end: j.end || new Date(Date.parse(slot) + SLOT_MIN * 60_000).toISOString(), channel, zoom: j.zoom || "" });
      try { localStorage.setItem("ya_lead", "1"); } catch {}
      window.dataLayer = window.dataLayer || [];
      // GTM: same "generate_lead" event as the lead forms, so the Google Ads conversion counts bookings too.
      window.dataLayer.push({ event: "generate_lead", lead_source: "book", lead_area: TOPICS.find((t) => t.key === topic)?.area || "general", booking_channel: channel, user_data: { phone_number: phone.replace(/^0/, "+972") } });
      requestAnimationFrame(() => document.getElementById("bk")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (x) {
      setState("error");
      setErr(String(x).includes("limit") ? "כבר קבעתם שיחה היום. לשינוי, התקשרו או כתבו ב-WhatsApp." : "משהו השתבש. אפשר להתקשר או לשלוח הודעת WhatsApp.");
    }
  }

  if (done)
    return (
      <div className="bk-card bk-done" role="status">
        <span className="bk-ok"><Icon name="check" size={28} /></span>
        <strong>השיחה נקבעה</strong>
        <p className="bk-when">{done.when}</p>
        {done.channel === "phone" ? (
          <p>יאיר יתקשר אליכם בשעה שנקבעה. אם משהו משתנה, אפשר לכתוב לו ב-WhatsApp.</p>
        ) : done.zoom ? (
          <p>זו שיחת זום. <a href={done.zoom} target="_blank" rel="noopener" className="bk-link">קישור לשיחה</a></p>
        ) : (
          <p>זו שיחת זום. יאיר ישלח לכם את הקישור ב-WhatsApp לפני השיחה.</p>
        )}
        <a className="btn-navy" href={gcalLink(done.start, done.end, done.channel, done.zoom)} target="_blank" rel="noopener">הוסיפו ליומן שלכם</a>
        <p className="bk-prep"><b>כדאי להכין:</b> מכתבים מביטוח לאומי, סיכומים רפואיים ואת תאריך האירוע.</p>
      </div>
    );

  if (loadErr || (days && !days.length))
    return (
      <div className="bk-card">
        <p className="bk-h">{loadErr ? "לא הצלחנו לטעון את היומן כרגע." : "אין כרגע שעות פנויות ביומן."}</p>
        <p>אפשר לדבר עם יאיר עכשיו:</p>
        <div className="bk-now"><a href={telHref()} className="btn-navy" data-track="call"><Icon name="phone" size={18} />התקשרו</a><a href={waHref()} className="bk-wa" target="_blank" rel="noopener" data-track="whatsapp"><Icon name="wa" size={18} />WhatsApp</a></div>
      </div>
    );

  const current = days?.find((d) => d.date === day);
  return (
    <div className="bk-card">
      <p className="bk-h"><span className="bk-n">1</span>בחרו יום</p>
      {!days ? (
        <p className="bk-load" role="status">טוען שעות פנויות...</p>
      ) : (
        <div className="bk-days" role="radiogroup" aria-label="יום">
          {days.map((d) => {
            const label = d.date === todayKey() ? "היום" : d.date === todayKey(1) ? "מחר" : dayName(d.slots[0]);
            return (
              <button key={d.date} type="button" role="radio" aria-checked={d.date === day} className={d.date === day ? "on" : ""} onClick={() => pickDay(d.date)}>
                <b>{label}</b><small>{dayDate(d.slots[0])}</small>
              </button>
            );
          })}
        </div>
      )}

      {current && (
        <div ref={timesRef}>
          <p className="bk-h"><span className="bk-n">2</span>בחרו שעה <small>שיחה של {SLOT_MIN} דקות</small></p>
          <div className="bk-times" role="radiogroup" aria-label="שעה">
            {current.slots.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={s === slot} className={s === slot ? "on" : ""} onClick={() => pickSlot(s)}>{timeLabel(s)}</button>
            ))}
          </div>
        </div>
      )}
      {err && !slot && <p className="err" role="alert">{err}</p>}

      {slot && (
        <form ref={formRef} className="bk-form" onSubmit={onSubmit} noValidate>
          <p className="bk-h"><span className="bk-n">3</span>הפרטים שלכם</p>
          <p className="bk-sel">{whenLabel(slot)} <button type="button" onClick={() => setSlot("")}>שינוי</button></p>

          <fieldset className="bk-seg">
            <legend>איך נדבר?</legend>
            {(["phone", "zoom"] as Channel[]).map((c) => (
              <label key={c} className={channel === c ? "on" : ""}>
                <input type="radio" name="channel" value={c} checked={channel === c} onChange={() => setChannel(c)} />
                {c === "phone" ? "בטלפון" : "בזום"}
              </label>
            ))}
          </fieldset>

          <fieldset className="bk-topics">
            <legend>במה מדובר? <small>(לא חובה)</small></legend>
            {TOPICS.map((t) => (
              <label key={t.key} className={topic === t.key ? "on" : ""}>
                <input type="radio" name="topic" value={t.key} checked={topic === t.key} onChange={() => setTopic(t.key)} />
                {t.label}
              </label>
            ))}
          </fieldset>

          <div className="lead compact">
            <label htmlFor="bk-name">שם מלא</label>
            <input id="bk-name" name="name" type="text" autoComplete="name" required />
            <label htmlFor="bk-tel">טלפון</label>
            <input id="bk-tel" name="tel" type="tel" inputMode="tel" autoComplete="tel" required dir="ltr"
              aria-invalid={telErr ? true : undefined} aria-describedby={telErr ? "bk-tel-err" : undefined}
              onBlur={(e) => setTelErr(e.currentTarget.value.trim() && !normPhone(e.currentTarget.value) ? PHONE_ERR : "")}
              onInput={(e) => { if (telErr && normPhone(e.currentTarget.value)) setTelErr(""); }} />
            {telErr && <p id="bk-tel-err" className="err field-err" role="alert">{telErr}</p>}
            <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <p className="consent">הפרטים ישמשו רק לתיאום השיחה ולחזרה אליכם בטלפון, ב-WhatsApp או ב-SMS, ולא לפרסום. <a href="/privacy">מדיניות הפרטיות</a></p>
            {err && <p className="err" role="alert">{err}</p>}
            <button type="submit" disabled={state === "sending"}>{state === "sending" ? "קובע..." : "קבעו את השיחה"}</button>
          </div>
        </form>
      )}
    </div>
  );
}
