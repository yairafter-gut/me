// STANDING RULE (Dan, 13.12.2026): every WhatsApp and e-mail link on the site opens with a message built from
// the page's displayed H1. On landing pages the H1 is dynamic (?kw= / utm_term), so the message follows
// the search term automatically. The H1 is always one of our own approved headlines (never raw ?kw=
// text), and it is URL-encoded, so nothing a visitor types reaches the message.
export function waMessage(h1?: string | null) {
  const t = (h1 || "").replace(/\s+/g, " ").trim().slice(0, 140);
  return t ? `שלום יאיר, הגעתי מהעמוד "${t}" ואשמח לייעוץ` : "שלום יאיר, אשמח לייעוץ";
}

/** mailto: subject + body from the page's H1 and its practice area (data-area on the hero). */
export function mailParts(h1?: string | null, area?: string | null) {
  const t = (h1 || "").replace(/\s+/g, " ").trim().slice(0, 140);
  const a = (area || "").trim().slice(0, 60);
  const subject = t ? `פנייה מהעמוד: ${t}` : "פנייה מהאתר";
  const body = t
    ? `שלום יאיר,\n\nהגעתי מהעמוד "${t}"${a ? ` העוסק ב${a}` : ""} ואשמח ליצירת קשר דחוף.\n\nשם:\nטלפון:\n`
    : "שלום יאיר,\n\nאשמח ליצירת קשר דחוף.\n\nשם:\nטלפון:\n";
  return { subject, body };
}
