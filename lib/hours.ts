/** Office hours, Israel time (verified GBP): Sun-Thu 09-19, Fri 09-12. */
export function openNow(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", weekday: "short", hour: "numeric", hourCycle: "h23" })
    .formatToParts(d).map((x) => [x.type, x.value]));
  const h = Number(p.hour);
  if (["Sun", "Mon", "Tue", "Wed", "Thu"].includes(p.weekday)) return h >= 9 && h < 19;
  if (p.weekday === "Fri") return h >= 9 && h < 12;
  return false;
}
