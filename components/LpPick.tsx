"use client";
import { useState } from "react";
import Icon from "./Icon";
import LeadForm from "./LeadForm";
import { PI_PICK } from "@/lib/personal-injury";

/** Early form for /lp/personal-injury: pick the kind of injury, then name + phone. The pick is optional. */
export default function LpPick() {
  const [area, setArea] = useState<string | undefined>(undefined);
  return (
    <section className="band lp-form" id="form">
      <div className="lp-form-in">
        <div>
          <h2>מה קרה?</h2>
          <p>בחרו את סוג הפגיעה והשאירו שם וטלפון. יאיר יתקשר, ישמע מה קרה ויבדוק אילו זכויות קיימות, ללא התחייבות.</p>
          <fieldset className="lp-pick">
            <legend className="sr-only">סוג הפגיעה</legend>
            {PI_PICK.map((p) => (
              <label key={p.label} className={area === p.area ? "on" : ""}>
                <input type="radio" name="pi-pick" value={p.area} checked={area === p.area} onChange={() => setArea(p.area)} />
                {area === p.area && <Icon name="check" size={16} />}{p.label}
              </label>
            ))}
          </fieldset>
        </div>
        <LeadForm source="lp-top" area={area || undefined} title="" compact idPrefix="lpf" />
      </div>
    </section>
  );
}
