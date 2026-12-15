import { NextResponse } from "next/server";
import { normPhone } from "@/lib/phone";
import { areaBySlug } from "@/lib/areas";
import { waTemplate, sms, clean, mask, limited, sameSite, clientIp } from "@/lib/notify";

/*
  Env vars (set in Vercel → Settings → Environment Variables):
  WHATSAPP_TOKEN            Meta permanent system-user token
  WHATSAPP_PHONE_NUMBER_ID  Cloud API phone number id
  WA_TEMPLATE_LEAD          template sent to the lead (default lead_thanks_case_type, 1 param: name)
  WA_TEMPLATE_OWNER         template sent to Yair (default new_lead_alert, params: name, phone, area)
  OWNER_WHATSAPP            Yair's mobile, e.g. 9725XXXXXXXX
  TWILIO_SID / TWILIO_TOKEN / TWILIO_FROM   optional SMS fallback
  LEADS_WEBHOOK_URL         optional: Google Apps Script / Make / Zapier URL that stores the lead (e.g. in a Sheet)
  LEADS_WEBHOOK_SECRET      optional: shared secret sent as "secret" in the body; the Sheet script should reject other requests
*/

const ok = () => NextResponse.json({ ok: true });
const fail = (status: number) => NextResponse.json({ ok: false }, { status });
const MAX_BODY = 4_000;

export async function POST(req: Request) {
  // Only the site's own forms may post here (blocks cross-site form spam / CSRF).
  if (!sameSite(req)) return fail(403);
  if (!(req.headers.get("content-type") || "").includes("application/json")) return fail(415);
  if (Number(req.headers.get("content-length") || 0) > MAX_BODY) return fail(413);

  const ip = clientIp(req);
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

  const areaName = areaBySlug(clean(b.area, 40))?.name || (clean(b.area, 40) === "torts" ? "נזיקין ונפילות" : "כללי");
  const lead = {
    time: new Date().toISOString(), name, phone, area: areaName,
    source: clean(b.source, 20), page: clean(b.page, 80), kw: clean(b.kw || b.utm_term),
    campaign: clean(b.utm_campaign), gclid: clean(b.gclid, 200),
  };
  console.log("lead", JSON.stringify({ time: lead.time, phone: mask(phone), area: areaName, source: lead.source, page: lead.page }));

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
      ? waTemplate(owner, process.env.WA_TEMPLATE_OWNER || "new_lead_alert", [name, local, areaName]).then(
          (ok) => ok || sms(owner, `ליד חדש: ${name} ${local} (${areaName})${lead.kw ? " | " + lead.kw : ""}`)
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
