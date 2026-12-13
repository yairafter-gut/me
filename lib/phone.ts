/** Israeli phone → "972…" digits, or "" when it is not a valid, complete number.
 *  Mobile 05X-XXXXXXX (10 digits), 07X-XXXXXXX (10), landline 0[2,3,4,8,9]-XXXXXXX (9).
 *  Accepts +972 / 972, dashes, spaces, brackets. Rejects dummies such as 050-0000000 or 050-1234567. */
export function normPhone(raw: string): string {
  const d = String(raw || "").replace(/\D/g, "");
  const intl = d.startsWith("972") ? d.slice(3).replace(/^0/, "") : d.startsWith("0") ? d.slice(1) : "";
  if (!/^(5\d{8}|7[2-9]\d{7}|[2-489]\d{7})$/.test(intl)) return "";
  const sub = intl.slice(-7);
  if (/^(\d)\1{6}$/.test(sub) || sub === "1234567" || sub === "7654321") return "";
  return "972" + intl;
}
export const PHONE_ERR = "נא להזין מספר טלפון מלא: 10 ספרות בנייד, 9 בקו נייח";
