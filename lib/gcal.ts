import { createSign } from "node:crypto";
import { TZ } from "./booking";

/*
  Google Calendar for /book, through a Google service account (no Google login on the site, no npm package).
  Env vars (Vercel → Settings → Environment Variables):
  GOOGLE_SA_EMAIL      service account address, e.g. booking@PROJECT.iam.gserviceaccount.com
  GOOGLE_SA_KEY        its private key (the "private_key" value of the JSON key, \n kept as written)
  GOOGLE_CALENDAR_ID   Yair's calendar, usually his Gmail address
  Yair shares his calendar with GOOGLE_SA_EMAIL with "Make changes to events" (see README → קביעת שיחה).
  Until all three are set, /book still works: slots follow office hours only, and bookings arrive as leads.
*/

const SCOPE = "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy";
const API = "https://www.googleapis.com/calendar/v3";

export const calendarOn = () => Boolean(process.env.GOOGLE_SA_EMAIL && process.env.GOOGLE_SA_KEY && process.env.GOOGLE_CALENDAR_ID);

let cached: { token: string; exp: number } | null = null;
const b64 = (s: string | Buffer) => Buffer.from(s).toString("base64url");

async function token() {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64(JSON.stringify({ iss: process.env.GOOGLE_SA_EMAIL, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const key = String(process.env.GOOGLE_SA_KEY).replace(/\\n/g, "\n");
  const sig = createSign("RSA-SHA256").update(`${head}.${claim}`).sign(key, "base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${sig}` }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!r.ok) throw new Error("gcal token " + r.status);
  const j = await r.json();
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return cached.token;
}

async function call(path: string, body: object) {
  const r = await fetch(API + path, {
    method: "POST",
    headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8_000),
  });
  if (!r.ok) throw new Error(`gcal ${path.split("?")[0]} ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

/** Busy ranges [start, end] in ms in Yair's calendar between two instants. */
export async function busy(from: string, to: string): Promise<[number, number][]> {
  const id = process.env.GOOGLE_CALENDAR_ID!;
  const j = await call("/freeBusy", { timeMin: from, timeMax: to, timeZone: TZ, items: [{ id }] });
  const cal = j.calendars?.[id];
  if (!cal || cal.errors?.length) throw new Error("gcal freebusy: " + JSON.stringify(cal?.errors || "no calendar"));
  return (cal.busy || []).map((b: { start: string; end: string }) => [Date.parse(b.start), Date.parse(b.end)]);
}

export async function createEvent(e: { start: string; end: string; summary: string; description: string; location?: string }) {
  const id = encodeURIComponent(process.env.GOOGLE_CALENDAR_ID!);
  return call(`/calendars/${id}/events`, {
    summary: e.summary,
    description: e.description,
    ...(e.location ? { location: e.location } : {}),
    start: { dateTime: e.start, timeZone: TZ },
    end: { dateTime: e.end, timeZone: TZ },
    reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 10 }] },
  });
}
