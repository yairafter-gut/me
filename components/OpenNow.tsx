"use client";
import { useEffect, useState } from "react";
import { openNow } from "@/lib/hours";

/** Live "office open now" badge for the ad landing pages. Renders after mount only (time is the visitor's clock). */
export default function OpenNow() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const tick = () => setOpen(openNow());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);
  if (open === null) return <p className="open-now" aria-hidden="true" />;
  return (
    <p className={`open-now${open ? "" : " off"}`}>
      <span className="open-dot" aria-hidden="true" />
      {open ? "המשרד פתוח עכשיו · מענה תוך דקות" : "המשרד סגור · נחזור אליכם בפתיחה"}
    </p>
  );
}
