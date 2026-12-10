import { NextResponse } from "next/server";
import { areaBySlug } from "@/lib/areas";

/*
  Env vars (set in Vercel → Settings → Environment Variables):
  WHATSAPP_TOKEN            Meta permanent system-user token
  WHATSAPP_PHONE_NUMBER_ID  Cloud API phone number id
  WA_TEMPLATE_LEAD          template sent to the lead (default lead_thanks_case_type, 1 param: name)
  WA_TEMPLATE_OWNER         template sent to Yair (default new_lead_alert, params: name, phone, area)
  OWNER_WHATSAPP            Yair's mobile, e.g. 9725XXXXXXXX
  TWILIO_SID / TWILIO_TOKEN / TWILIO_FROM   optional SMS fallback
  LEADS_WEBHOOK_URL         optional: Google Apps Script / Make / Zapier URL that stores the lead (e.g. in a Sheet)
*/

const GRAPH = "https://graph.facebook.com/v23.0";

function toIntl(p: string) {
  const d = p.replace(/\D/g, "");
  return d.startsWith("972") ? d : d.startsWith("0") ? "972" + d.slice(1) : d;
}

async function waTemplate(to: string, name: string, params: string[]) {
  const { WHATSAPP_TOKEN: token, WHATSAPP_PHONE_NUMBER_ID: id } = process.env;
  if (!token || !id) return false;
  const r = await fetch(`${GRAPH}/${id}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: { name, language: { code: "he" }, components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }] },
    }),
  });
  if (!r.ok) console.error("whatsapp", r.status, await r.text());
  return r.ok;
}

async function sms(to: string, body: string) {
  const { TWILIO_SID: sid, TWILIO_TOKEN: tok, TWILIO_FROM: from } = process.env;
  if (!sid || !tok || !from) return false;
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: "+" + to, From: from, Body: body }),
  });
  if (!r.ok) console.error("sms", r.status, await r.text());
  return r.ok;
}

const clean = (v: unknown, n = 120) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true }); // honeypot: bots fill the hidden field

  const name = clean(b.name, 60);
  const phone = toIntl(clean(b.phone, 20));
  if (name.length < 2 || !/^972\d{8,9}$/.test(phone)) return NextResponse.json({ ok: false }, { status: 422 });

  const areaName = areaBySlug(clean(b.area, 40))?.name || "כללי";
  const lead = {
    time: new Date().toISOString(), name, phone, area: areaName,
    source: clean(b.source, 20), page: clean(b.page, 80), kw: clean(b.kw || b.utm_term),
    campaign: clean(b.utm_campaign), gclid: clean(b.gclid, 200),
  };
  console.log("lead", JSON.stringify(lead));

  const owner = process.env.OWNER_WHATSAPP;
  const local = "0" + phone.slice(3);
  const results = await Promise.allSettled([
    // 1. Thank-you to the lead (WhatsApp, else SMS)
    waTemplate(phone, process.env.WA_TEMPLATE_LEAD || "lead_thanks_case_type", [name]).then(
      (ok) => ok || sms(phone, `שלום ${name}, תודה שפנית למשרד עו"ד יאיר אפטרגוט. נחזור אליך בהקדם.`)
    ),
    // 2. Alert to Yair
    owner
      ? waTemplate(owner, process.env.WA_TEMPLATE_OWNER || "new_lead_alert", [name, local, areaName]).then(
          (ok) => ok || sms(owner, `ליד חדש: ${name} ${local} (${areaName})${lead.kw ? " | " + lead.kw : ""}`)
        )
      : Promise.resolve(false),
    // 3. Store
    process.env.LEADS_WEBHOOK_URL
      ? fetch(process.env.LEADS_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) }).then((r) => r.ok)
      : Promise.resolve(false),
  ]);
  console.log("lead-delivery", results.map((r) => (r.status === "fulfilled" ? r.value : "error")));
  return NextResponse.json({ ok: true });
}
