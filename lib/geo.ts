// Location line for the ad landing pages (/lp/*).
// Google Ads fills these from the account's Final URL suffix:
//   loc_i={loc_interest_ms}&loc_p={loc_physical_ms}
// loc_i = location in the search ("עו"ד חיפה"), loc_p = where the searcher is. Both are Google geo
// target IDs (Google Ads API geotargets-2026-10-06.csv). Only IDs in this map are shown; any other value
// (raw text, unknown ID, a place outside our area) falls back to the general line, so the URL can never
// inject text into the page.
const CITY: Record<string, string> = {
  "1007973": "חיפה",
  "9260170": "חיפה",
  "9050472": "קריית אתא",
  "9196942": "קריית ביאליק",
  "9197006": "קריית מוצקין",
  "9197294": "קריית ים",
  "9196522": "נשר",
  "1007975": "טירת כרמל",
  "9196134": "קריית טבעון",
  "9197187": "כפר ביאליק",
  "9197007": "עתלית",
  "9196952": "דאלית אל-כרמל",
  "9197332": "עמק זבולון",
  "1008020": "יקנעם עילית",
  "9197284": "שפרעם",
  "1008007": "עכו",
  "9237305": "עכו",
};

export const FALLBACK_PLACE = "חיפה והקריות";

export function placeFromIds(interest?: string, physical?: string): string | null {
  // the place they searched for wins over where they are
  for (const v of [interest, physical]) {
    const id = (v || "").trim();
    if (/^\d{4,9}$/.test(id) && CITY[id]) return CITY[id];
  }
  return null;
}

export function locationLine(interest?: string, physical?: string) {
  return `ליווי משפטי לתושבי ${placeFromIds(interest, physical) || FALLBACK_PLACE}`;
}
