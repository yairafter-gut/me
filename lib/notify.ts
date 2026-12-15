// Server helpers shared by /api/lead and /api/book: WhatsApp/SMS sending and abuse limits.

const GRAPH = "https://graph.facebook.com/v23.0";

export async function waTemplate(to: string, name: string, params: string[]) {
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

export async function sms(to: string, body: string) {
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

export const clean = (v: unknown, n = 120) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, n);
/** "0501234567" → "050-***4567", so logs never hold a full phone number (Privacy Protection Regulations: data minimisation). */
export const mask = (intl: string) => "0" + intl.slice(3, 5) + "-***" + intl.slice(-4);

/*
  Abuse limits. Each lead triggers paid WhatsApp/SMS messages to the number typed in the form,
  so a bot could use the form to spam strangers or run up the bill (SMS pumping).
  In-memory counters are per server instance: a best-effort layer. For a hard limit, also add
  a Vercel Firewall rate-limit rule on /api/lead and /api/book (see README).
*/
const hits = new Map<string, number[]>();
export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5_000) for (const [k, v] of hits) if (!v.some((t) => now - t < 86_400_000)) hits.delete(k);
  return list.length > max;
}

/** Only the site's own pages may post (blocks cross-site form spam / CSRF). */
export function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") !== "cross-site";
  try {
    const host = new URL(origin).host;
    return host === req.headers.get("host") || host === new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.aftergut-law.co.il").host;
  } catch { return false; }
}

export const clientIp = (req: Request) => (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
