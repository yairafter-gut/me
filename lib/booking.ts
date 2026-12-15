// Booking calendar on /book: slots, office hours and topics. Shared by the page and /api/book (no secrets here).
// Office hours as on the verified Google Business Profile: Sun-Thu 09:00-19:00, Fri 09:00-12:00 (Israel time).

export const TZ = "Asia/Jerusalem";
export const SLOT_MIN = 20;
export const DAYS_AHEAD = 14; // how far ahead a visitor can book
export const MIN_NOTICE_MIN = 60; // no slot that starts in less than an hour

// JS weekday (0 = Sunday) → [open hour, close hour]
const HOURS: Record<number, [number, number]> = { 0: [9, 19], 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 12] };

export const TOPICS = [
  { key: "work", label: "תאונת עבודה", area: "work-accidents" },
  { key: "road", label: "תאונת דרכים", area: "road-accidents" },
  { key: "nii", label: "ביטוח לאומי", area: "bituach-leumi" },
  { key: "fall", label: "נפילה", area: "torts" },
  { key: "other", label: "אחר", area: "" },
] as const;
export type TopicKey = (typeof TOPICS)[number]["key"];
export const topicBy = (k: unknown) => TOPICS.find((t) => t.key === k);

export const CHANNELS = { phone: "טלפון", zoom: "זום" } as const;
export type Channel = keyof typeof CHANNELS;

/** Minutes that Israel time is ahead of UTC at a given instant (handles summer time). */
function offsetMin(ms: number) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(ms)).map((x) => [x.type, x.value])
  );
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
  return Math.round((asUtc - Math.floor(ms / 60_000) * 60_000) / 60_000);
}

/** Israel wall-clock time → UTC ms. */
function israelToUtc(y: number, m: number, d: number, h: number, min: number) {
  const guess = Date.UTC(y, m - 1, d, h, min);
  const first = guess - offsetMin(guess) * 60_000;
  return guess - offsetMin(first) * 60_000;
}

/** Israel calendar date (y, m, d, weekday) of an instant. */
function israelDate(ms: number) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" })
      .formatToParts(new Date(ms)).map((x) => [x.type, x.value])
  );
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return { y: +p.year, m: +p.month, d: +p.day, wd };
}

export type Day = { date: string; slots: string[] }; // date = YYYY-MM-DD (Israel), slots = ISO start times (UTC)

/** Every slot in office hours from now until DAYS_AHEAD, before calendar conflicts are removed. */
export function candidateDays(now = Date.now()): Day[] {
  const out: Day[] = [];
  const earliest = now + MIN_NOTICE_MIN * 60_000;
  for (let i = 0; i <= DAYS_AHEAD; i++) {
    const { y, m, d, wd } = israelDate(now + i * 86_400_000);
    const hrs = HOURS[wd];
    if (!hrs) continue;
    const slots: string[] = [];
    for (let t = hrs[0] * 60; t + SLOT_MIN <= hrs[1] * 60; t += SLOT_MIN) {
      const ms = israelToUtc(y, m, d, Math.floor(t / 60), t % 60);
      if (ms >= earliest) slots.push(new Date(ms).toISOString());
    }
    if (slots.length) out.push({ date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, slots });
  }
  return out;
}

/** "יום שלישי, 16.12 בשעה 10:20" */
export function whenLabel(iso: string) {
  const dt = new Date(iso);
  const day = new Intl.DateTimeFormat("he-IL", { timeZone: TZ, weekday: "long" }).format(dt);
  const date = new Intl.DateTimeFormat("he-IL", { timeZone: TZ, day: "numeric", month: "numeric" }).format(dt);
  return `${day}, ${date} בשעה ${timeLabel(iso)}`;
}
export const timeLabel = (iso: string) =>
  new Intl.DateTimeFormat("he-IL", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
