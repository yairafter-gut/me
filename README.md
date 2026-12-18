# אתר עו"ד יאיר אפטרגוט (Next.js + Vercel)

## העלאה לאוויר
1. מעלים את התיקייה ל-GitHub (או `npx vercel` מהתיקייה).
2. ב-Vercel: New Project → בוחרים את הריפו → Deploy.
3. Settings → Environment Variables: ממלאים לפי `.env.example` (טלפון, WhatsApp, GTM, מפתחות Meta).
4. Settings → Domains: מוסיפים את הדומיין. ב-LiveDNS: רשומת A ל-`76.76.21.21` ו-CNAME של `www` ל-`cname.vercel-dns.com` (Vercel יציג את הערכים המדויקים).

## דפים
- `/` דף בית · `/road-accidents` · `/work-accidents` · `/bituach-leumi` · `/idf-veterans` · `/terror-victims` · `/insurance-claims`
- `/privacy`, `/accessibility`

## כותרות דינמיות (Google Ads)
Final URL suffix ברמת החשבון: `kw={keyword}&utm_source=google&utm_medium=cpc&utm_campaign={campaignid}`
הכותרת נבחרת מרשימה מאושרת ב-`lib/areas.ts` (שדה `rules`) לפי מילת החיפוש. מילת החיפוש עצמה לעולם לא מודפסת בדף.

## לידים
`app/api/lead/route.ts`: כל ליד שולח WhatsApp לפונה (תבנית `lead_thanks_case_type`), WhatsApp ליאיר (תבנית `new_lead_alert`), ו-SMS כגיבוי אם WhatsApp נכשל. אפשר גם לשמור ל-Google Sheet דרך `LEADS_WEBHOOK_URL`.

### גיליון הלידים ותיקים משלמים
- כל ליד נשמר בגיליון "לידים מהאתר" בדרייב דרך Apps Script (`docs/leads-sheet.gs`, הוראות התקנה בראש הקובץ) → `LEADS_WEBHOOK_URL` + `LEADS_WEBHOOK_SECRET` ב-Vercel.
- נשמרים: זמן, שם, טלפון, תחום, טופס, עמוד, מילת חיפוש, קמפיין, utm_source/medium, מיקום הקליק (`loc_physical_ms`), GCLID/GBRAID/WBRAID.
- ליד שהפך לתיק: בגיליון סטטוס "תיק נפתח" + תאריך פתיחה (+ שווי). הלשונית "העלאה לגוגל אדס" מתמלאת אוטומטית, ו-Google Ads מושך אותה בהעלאה מתוזמנת (Goals → Uploads → Schedules → Google Sheets) לפעולת המרה "תיק נפתח".

תבנית ליאיר להגשה ב-Meta (UTILITY, he), שם `new_lead_alert`:
> ליד חדש מהאתר: {{1}}, טלפון {{2}}, תחום: {{3}}. מומלץ לחזור תוך 5 דקות.

## מדידה (GTM-KNR636BM)
הטופס דוחף ל-dataLayer אירוע `generate_lead` עם `lead_source`, `lead_area` ו-`user_data.phone_number` (ל-Enhanced Conversions).
ב-GTM: טריגר Custom Event `generate_lead` → תג GA4 Event + תג Google Ads Conversion (AW-18617723094).
קליקים על טלפון/WhatsApp: טריגר Click URL מתחיל ב-`tel:` / `https://wa.me`.

## אבטחה
- כותרות אבטחה (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy) ב-`next.config.ts`. דומיין חיצוני חדש (למשל כלי צ'אט) צריך להיכנס ל-CSP, אחרת הדפדפן יחסום אותו.
- `/api/lead`: רק מהאתר עצמו (Origin), honeypot + מלכודת זמן, מגבלת קצב לפי IP (5 ב-10 דקות, 20 ביום) ולפי מספר (2 ביום), מספרים ישראליים בלבד, WhatsApp/SMS לפונה רק לנייד. בלוגים הטלפון מוסתר ושם הפונה לא נרשם.
- מומלץ להוסיף ב-Vercel → Firewall → Rate Limiting כלל על `/api/lead` (למשל 10 בקשות לדקה ל-IP), כי המגבלה בקוד היא לכל שרת בנפרד.
- `LEADS_WEBHOOK_SECRET`: אם הלידים נשמרים ב-Google Sheet דרך Apps Script, הסקריפט צריך לדחות בקשה שה-`secret` שלה שונה.
