/**
 * Google Apps Script bound to the "לידים מהאתר" Google Sheet.
 * Receives each lead from /api/lead (LEADS_WEBHOOK_URL) and appends a row to the "לידים" tab.
 *
 * Install (once):
 * 1. In the Sheet: Extensions → Apps Script. Replace the code with this file. Set SECRET to the
 *    same value as LEADS_WEBHOOK_SECRET in Vercel.
 * 2. Run `setup` once (approve the permissions prompt).
 * 3. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 *    Copy the /exec URL into Vercel as LEADS_WEBHOOK_URL.
 * The URL is public, so every request must carry SECRET; anything else is ignored.
 */
const SECRET = 'PASTE_LEADS_WEBHOOK_SECRET_HERE';
const SHEET_ID = '10rLfivUPXrjZOKOyEM_8_rd-YDdUeGj9rE4NRL-NrnQ'; // "לידים מהאתר" in Yair's Drive
const LEADS = 'לידים';
const UPLOAD = 'העלאה לגוגל אדס';
const SETTINGS = 'הגדרות';

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (_) { return out_(false); }
  if (!b || typeof b !== 'object' || b.secret !== SECRET) return out_(false);

  // A leading ' stores the value as text: keeps the 0 in phone numbers and blocks formula injection ("=..." typed in the form).
  const t = (v) => { const s = String(v == null ? '' : v).slice(0, 300); return s ? "'" + s : ''; };
  const phone = String(b.phone || '');
  const local = /^972\d{8,9}$/.test(phone) ? '0' + phone.slice(3) : phone;
  const when = new Date(b.time || Date.now());

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    SpreadsheetApp.openById(SHEET_ID).getSheetByName(LEADS).appendRow([
      isNaN(when) ? new Date() : when, t(b.name), t(local), t(b.area), t(b.source), t(b.page), t(b.kw),
      t(b.campaign), t(b.utm_source), t(b.utm_medium), t(b.loc), t(b.gclid), t(b.gbraid), t(b.wbraid), 'חדש',
      // P (case-opened date) and Q (value) are Yair's; the city goes last so the upload formula's columns stay put.
      '', '', t(b.city),
    ]);
  } finally {
    lock.releaseLock();
  }
  return out_(true);
}

function out_(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
}

/** Run once: time zone, column formats and the Google Ads upload formula. Safe to run again. */
function setup() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  ss.setSpreadsheetTimeZone('Asia/Jerusalem');
  const leads = ss.getSheetByName(LEADS);
  leads.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm');
  leads.getRange('C2:C').setNumberFormat('@');
  leads.getRange('P2:P').setNumberFormat('dd/mm/yyyy');
  leads.getRange('Q2:Q').setNumberFormat('#,##0 ₪');
  if (!leads.getRange('R1').getValue()) leads.getRange('R1').setValue('עיר');

  // Rows with status "תיק נפתח" and a case-opened date, in Google Ads' offline conversion format.
  // Conversion time: the case-opened date at 12:00, or the lead time + 1 hour when the case opened the same day
  // (Google Ads rejects a conversion time earlier than the click).
  const L = "'" + LEADS + "'!", G = "'" + SETTINGS + "'!";
  ss.getSheetByName(UPLOAD).getRange('A2').setFormula(
    '=IFERROR(ARRAYFORMULA(FILTER({' +
      L + 'L2:L,' +
      'IF(' + L + 'C2:C="","","+972"&MID(' + L + 'C2:C,2,20)),' +
      'IF(' + L + 'A2:A="","",' + G + '$B$2),' +
      'TEXT(IF(INT(' + L + 'P2:P)>INT(' + L + 'A2:A),INT(' + L + 'P2:P)+TIME(12,0,0),' + L + 'A2:A+TIME(1,0,0)),"yyyy-mm-dd HH:mm:ss"),' +
      'IF(' + L + 'Q2:Q="",' + G + '$B$4,' + L + 'Q2:Q),' +
      'IF(' + L + 'A2:A="","",' + G + '$B$3)},' +
      L + 'O2:O="תיק נפתח",' + L + 'P2:P<>"")),"")'
  );
}
