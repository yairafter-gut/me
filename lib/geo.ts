/*
  Google Ads location IDs → Hebrew city name.
  Every campaign's final URL suffix adds loc_physical_ms={loc_physical_ms} (where the searcher is)
  and loc_interest_ms={loc_interest_ms} (the place named in the search), so each lead carries the city.
  IDs are from Google's geotargets table (geotargets-2026-10-06.csv). An ID not listed here is kept as is.
*/
const GEO: Record<string, string> = {
  "2376": "ישראל",
  "20515": "מחוז חיפה",
  "20519": "מחוז הצפון",
  "1007973": "חיפה",
  "9260170": "חיפה",
  "9050472": "קרית אתא",
  "9196942": "קרית ביאליק",
  "9197006": "קרית מוצקין",
  "9197294": "קרית ים",
  "9196134": "קרית טבעון",
  "1007975": "טירת כרמל",
  "9196522": "נשר",
  "9197187": "כפר ביאליק",
  "9197332": "עמק זבולון",
  "9197007": "עתלית",
  "9196952": "דאליית אל-כרמל",
  "9193436": "חוף הכרמל",
  "9252663": "חוף הכרמל",
  "1008020": "יקנעם עילית",
  "1008007": "עכו",
  "9237305": "עכו",
  "9197284": "שפרעם",
  "9218214": "טמרה",
  "1008012": "כרמיאל",
  "1008015": "נהריה",
  "1008014": "מגדל העמק",
  "1008016": "נצרת",
  "1008017": "נוף הגליל",
  "1008008": "עפולה",
  "1007972": "חדרה",
  "9197436": "זכרון יעקב",
  "9197414": "אור עקיבא",
  "9263186": "אעבלין",
  "9256014": "עילבון",
};

const ID = /^\d{1,12}$/;

/** "9050472" → "קרית אתא". Unknown or empty IDs: undefined, or "מיקום <id>" so the lead still keeps it. */
export function cityName(id?: unknown): string | undefined {
  const v = String(id ?? "").trim();
  if (!ID.test(v)) return undefined;
  return GEO[v] || `מיקום ${v}`;
}
