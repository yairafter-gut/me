import { NextResponse } from "next/server";
import { normPhone } from "@/lib/phone";
import { candidateDays, whenLabel, topicBy, CHANNELS, SLOT_MIN, type Channel } from "@/lib/booking";
import { calendarOn, busy, createEvent } from "@/lib/gcal";
import { waTemplate, sms, clean, mask, limited, sameSite, clientIp } from "@/lib/notify";

/*
  /book calendar. GET → free slots. POST → books one.
  Uses the same env vars as /api/lead (WhatsApp, SMS, LEADS_WEBHOOK_URL) plus:
  GOOGLE_SA_EMAIL / GOOGLE_SA_KEY / GOOGLE_CALENDAR_ID   Yair's Google Calendar (lib/gcal.ts)
  ZOOM_LINK              Yair's personal Zoom meeting link, sent to whoever picks Zoom
  WA_TEMPLATE_BOOKING    optional approved template to the visitor, params: name, time, how ("בטלפון" / Zoom link)
*/

export const dynamic = "force-dynamic";
const MAX_BODY = 4_000;
const ok = (extra: object = {}) => NextResponse.json({ ok: true, ...extra });
const fail = (status: number, extra: object = {}) => NextResponse.json({ ok: false, ...extra }, { status });
const overlaps = (s: number, list: [number, number][]) => list.some(([a, b]) => s < b && s + SLOT_MIN * 60_000 > a);

async function freeDays() {
  const days = candidateDays();
  if (!calendarOn() || !days.length) return { days, calendar: false };
  try {
    const last = days[days.length - 1].slots.at(-1)!;
    const taken = await busy(days[0].slots[0], new Date(Date.parse(last) + SLOT_MIN * 60_000).toISOString());
    const free = days.map((d) => ({ ...d, slots: d.slots.filter((s) => !overlaps(Date.parse(s), taken)) })).filter((d) => d.slots.length);
    return { days: free, calendar: true };
  } catch (e) {
    console.error(String(e));
    return { days, calendar: false };
  }
}

export async function GET() {
  const { days } = await freeDays();
  return NextResponse.json({ days }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  if (!sameSite(req)) return fail(403);
  if (!(req.headers.get("content-type") || "").includes("application/json")) return fail(415);
  if (Number(req.headers.get("content-length") || 0) > MAX_BODY) return fail(413);
  const ip = clientIp(req);
  if (limited("book-ip:" + ip, 5, 10 * 60_000) || limited("book-ipday:" + ip, 20, 86_400_000)) return fail(429);

  let b: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return fail(413);
    b = JSON.parse(raw);
    if (!b || typeof b !== "object" || Array.isArray(b)) return fail(400);
  } catch { return fail(400); }

  // Bots: honeypot filled or sent faster than a person can. Answer "ok", do nothing.
  if (b.website) return ok();
  const elapsed = Number(b.t);
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 1_500) return ok();

  const name = clean(b.name, 60);
  const phone = normPhone(clean(b.phone, 20));
  if (name.length < 2 || !phone) return fail(422);
  const channel: Channel = b.channel === "zoom" ? "zoom" : "phone";
  const topic = topicBy(b.topic);
  const start = clean(b.start, 30);

  // The slot must be one we offer right now, and still free in Yair's calendar.
  const { days, calendar } = await freeDays();
  if (!days.some((d) => d.slots.includes(start))) return fail(409, { reason: "taken" });
  if (limited("book-phone:" + phone, 2, 86_400_000)) return fail(429);

  const end = new Date(Date.parse(start) + SLOT_MIN * 60_000).toISOString();
  const when = whenLabel(start);
  const local = "0" + phone.slice(3);
  const zoom = channel === "zoom" ? process.env.ZOOM_LINK || "" : "";
  const topicLabel = topic?.label || "לא צוין";
  const lead = {
    time: new Date().toISOString(), name, phone, area: topicLabel, source: "book", page: "/book",
    kw: clean(b.kw || b.utm_term), campaign: clean(b.utm_campaign), gclid: clean(b.gclid, 200),
    booking: { start, channel },
  };
  console.log("booking", JSON.stringify({ time: lead.time, phone: mask(phone), start, channel, topic: topic?.key }));

  let inCalendar = false;
  if (calendar) {
    try {
      await createEvent({
        start, end,
        summary: `שיחה ב${CHANNELS[channel]}: ${name} (${topicLabel})`,
        description: [`שם: ${name}`, `טלפון: ${local}`, `במה מדובר: ${topicLabel}`, `ערוץ: ${CHANNELS[channel]}`, zoom ? `זום: ${zoom}` : "", lead.kw ? `מילת חיפוש: ${lead.kw}` : "", "נקבע דרך האתר (/book)"].filter(Boolean).join("\n"),
        location: zoom || undefined,
      });
      inCalendar = true;
    } catch (e) { console.error(String(e)); }
  }

  const mobile = /^9725\d{8}$/.test(phone);
  const owner = process.env.OWNER_WHATSAPP;
  const how = channel === "zoom" ? (zoom ? `בזום: ${zoom}` : "בזום, הקישור יישלח לפני השיחה") : "בטלפון, יאיר יתקשר אליך";
  const results = await Promise.allSettled([
    // 1. Confirmation to the visitor (mobile only): approved template if set, else SMS.
    mobile
      ? (process.env.WA_TEMPLATE_BOOKING ? waTemplate(phone, process.env.WA_TEMPLATE_BOOKING, [name, when, how]) : Promise.resolve(false)).then(
          (ok) => ok || sms(phone, `שלום ${name}, נקבעה לך שיחה עם עו"ד יאיר אפטרגוט ב${when}, ${how}.`)
        )
      : Promise.resolve(false),
    // 2. Alert to Yair, with the time in the "area" field of the existing template.
    owner
      ? waTemplate(owner, process.env.WA_TEMPLATE_OWNER || "new_lead_alert", [name, local, `${topicLabel} · שיחה ב${CHANNELS[channel]} ${when}`]).then(
          (ok) => ok || sms(owner, `שיחה חדשה מהאתר: ${name} ${local}, ${CHANNELS[channel]}, ${when} (${topicLabel})`)
        )
      : Promise.resolve(false),
    // 3. Store, like every lead.
    process.env.LEADS_WEBHOOK_URL
      ? fetch(process.env.LEADS_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...lead, secret: process.env.LEADS_WEBHOOK_SECRET || "" }),
          signal: AbortSignal.timeout(8_000),
        }).then((r) => r.ok)
      : Promise.resolve(false),
  ]);
  console.log("booking-delivery", inCalendar, results.map((r) => (r.status === "fulfilled" ? r.value : "error")));
  return ok({ when, start, end, channel, zoom });
}
