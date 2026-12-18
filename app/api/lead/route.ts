import { NextResponse } from "next/server";
import { normPhone } from "@/lib/phone";
import { areaBySlug } from "@/lib/areas";
import { cityName } from "@/lib/geo";

/*
  Env vars (set in Vercel → Settings → Environment Variables):
  WHATSAPP_TOKEN            Meta permanent system-user token
  WHATSAPP_PHONE_NUMBER_ID  Cloud API phone number id
  WA_TEMPLATE_LEAD          template sent to the lead (default lead_thanks_case_type, 1 param: name)
  WA_TEMPLATE_OWNER         template sent to Yair (default new_lead_alert, params: name, phone, area)
  OWNER_WHATSAPP            Yair's mobile, e.g. 9725XXXXXXXX
  TWILIO_SID / TWILIO_TOKEN / TWILIO_FROM   optional SMS fallback
  LEADS_WEBHOOK_URL         optional: Google Apps Script web app that stores the lead in the leads Sheet (docs/leads-sheet.gs)
  LEADS_WEBHOOK_SECRET      optional: shared secret sent as "secret" in the body; the Sheet script should reject other requests
*/

const GRAPH = "https://graph.facebook.com/v23.0";


async function waTemplate(to: string, name: string, params: string[]) {
  const { WHATSAPP_TOKEN: token, WHATSAPP_PHONE_NUMBER_ID: id } = process.env;
  if (!token || !id) return false;
  const r = await fetch(`${GRAPH}/${id}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(8_000),
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: { name, language: { code: "he" }, components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }] },
    }),
  });
  if (!r.ok) console.error("whatsapp", r.status, (await r.text()).slice(0, 300));
  return r.ok;
}

async function sms(to: string, body: string) {
  const { TWILIO_SID: sid, TWILIO_TOKEN: tok, TWILIO_FROM: from } = process.env;
  if (!sid || !tok || !from) return false;
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
    signal: AbortSignal.timeout(8_000),
    body: new URLSearchParams({ To: "+" + to, From: from, Body: body }),
  });
  if (!r.ok) console.error("sms", r.status, (await r.text()).slice(0, 300));
  return r.ok;
}

const clean = (v: unknown, n = 120) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, n);
const ok = () => NextResponse.json({ ok: true });
const fail = (status: number) => NextResponse.json({ ok: false }, { status });
/** "0501234567" → "050-***4567", so logs never hold a full phone number (Privacy Protection Regulations: data minimisation). */
const mask = (intl: string) => "0" + intl.slice(3, 5) + "-***" + intl.slice(-4);

/*
  Abuse limits. Each lead triggers paid WhatsApp/SMS messages to the number typed in the form,
  so a bot could use the form to spam strangers or run up the bill (SMS pumping).
  In-memory counters are per server instance: a best-effort layer. For a hard limit, also add
  a Vercel Firewall rate-limit rule on /api/lead (see README).
*/
const MAX_BODY = 4_000;
const hits = new Map<string, number[]>();
function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5_000) for (const [k, v] of hits) if (!v.some((t) => now - t < 86_400_000)) hits.delete(k);
  return list.length > max;
}

function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") !== "cross-site";
  try {
    const host = new URL(origin).host;
    return host === req.headers.get("host") || host === new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.aftergut-law.co.il").host;
  } catch { return false; }
}

export async function POST(req: Request) {
  // Only the site's own forms may post here (blocks cross-site form spam / CSRF).
  if (!sameSite(req)) return fail(403);
  if (!(req.headers.get("content-type") || "").includes("application/json")) return fail(415);
  if (Number(req.headers.get("content-length") || 0) > MAX_BODY) return fail(413);

  const ip = (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
  if (limited("ip:" + ip, 5, 10 * 60_000) || limited("ipday:" + ip, 20, 86_400_000)) return fail(429);

  let b: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return fail(413);
    b = JSON.parse(raw);
    if (!b || typeof b !== "object" || Array.isArray(b)) return fail(400);
  } catch { return fail(400); }

  // Bots: the hidden honeypot field is filled, or the form was sent faster than a person can type.
  // Answer "ok" so the bot learns nothing, but send and store nothing.
  if (b.website) return ok();
  const elapsed = Number(b.t);
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 1_500) return ok();

  const name = clean(b.name, 60);
  const phone = normPhone(clean(b.phone, 20));
  // Israeli numbers only, complete and not a dummy (lib/phone.ts). Same rule as the form.
  if (name.length < 2 || !phone) return fail(422);
  // The same number may get at most 2 messages a day, whoever sends the form.
  if (limited("phone:" + phone, 2, 86_400_000)) return ok();

  const areaName = areaBySlug(clean(b.area, 40))?.name || "כללי";
  // City of the ad click: where the searcher is, else the place named in the search (lib/geo.ts).
  const city = cityName(clean(b.loc_physical_ms, 20)) || cityName(clean(b.loc_interest_ms, 20)) || "";
  const areaCity = city ? `${areaName} · ${city}` : areaName;
  const lead = {
    time: new Date().toISOString(), name, phone, area: areaName,
    source: clean(b.source, 20), page: clean(b.page, 80), kw: clean(b.kw || b.utm_term),
    campaign: clean(b.utm_campaign), utm_source: clean(b.utm_source, 40), utm_medium: clean(b.utm_medium, 40),
    // Google Ads location id of the click ({loc_physical_ms} in the final URL suffix), when the ad passes it.
    loc: clean(b.loc_physical_ms, 20),
    // Click ids, kept so a lead that becomes a paying case can be reported back to Google Ads (offline conversion import).
    gclid: clean(b.gclid, 200), gbraid: clean(b.gbraid, 200), wbraid: clean(b.wbraid, 200),
    // City name of the click, from the location id (lib/geo.ts).
    city,
  };
  console.log("lead", JSON.stringify({ time: lead.time, phone: mask(phone), area: areaName, city, source: lead.source, page: lead.page }));

  const mobile = /^9725\d{8}$/.test(phone);
  const owner = process.env.OWNER_WHATSAPP;
  const local = "0" + phone.slice(3);
  const results = await Promise.allSettled([
    // 1. Thank-you to the lead (WhatsApp, else SMS). Mobile numbers only: landlines cannot receive either.
    mobile
      ? waTemplate(phone, process.env.WA_TEMPLATE_LEAD || "lead_thanks_case_type", [name]).then(
          (ok) => ok || sms(phone, `שלום ${name}, תודה שפנית למשרד עו"ד יאיר אפטרגוט. נחזור אליך בהקדם.`)
        )
      : Promise.resolve(false),
    // 2. Alert to Yair
    owner
      ? waTemplate(owner, process.env.WA_TEMPLATE_OWNER || "new_lead_alert", [name, local, areaCity]).then(
          (ok) => ok || sms(owner, `ליד חדש: ${name} ${local} (${areaCity})${lead.kw ? " | " + lead.kw : ""}`)
        )
      : Promise.resolve(false),
    // 3. Store. LEADS_WEBHOOK_SECRET is sent so the Sheet script can reject requests that are not from this site.
    process.env.LEADS_WEBHOOK_URL
      ? fetch(process.env.LEADS_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...lead, secret: process.env.LEADS_WEBHOOK_SECRET || "" }),
          signal: AbortSignal.timeout(8_000),
        }).then((r) => r.ok)
      : Promise.resolve(false),
  ]);
  console.log("lead-delivery", results.map((r) => (r.status === "fulfilled" ? r.value : "error")));
  return ok();
}
