// Structured data (schema.org JSON-LD) for the whole site, as one linked graph.
// Site-wide nodes (office, Yair, website) live in the root layout; every page adds its own
// WebPage + BreadcrumbList (+ Service / BlogPosting / FAQPage) and points back to them by @id.
// Rules: NAP and opening hours must match the verified Google Business Profile.
// No priceRange (bar ad rule: no fee references). Reviews: only the real Google reviews in lib/reviews.ts.
import { SITE, socialUrls } from "./site";
import { AREAS, type Area } from "./areas";

const U = SITE.url;
export const ID = { office: `${U}/#office`, person: `${U}/#yair`, site: `${U}/#website`, logo: `${U}/#logo` };
const PHONE = "+972-50-477-4032";

export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["LegalService", "Attorney"],
      "@id": ID.office,
      name: SITE.name,
      alternateName: ["יאיר אפטרגוט עורך דין", "Yair Aftergut, Attorney", "Aftergut Law"],
      description: 'משרד עורכי דין לנזקי גוף ומיצוי זכויות: תאונות דרכים, תאונות עבודה, ביטוח לאומי, נכי צה"ל, נפגעי פעולות איבה ותביעות ביטוח.',
      url: U,
      telephone: PHONE,
      email: SITE.email,
      logo: { "@type": "ImageObject", "@id": ID.logo, url: `${U}/images/logo.jpg`, caption: SITE.name },
      image: [`${U}/images/about-portrait.webp`, `${U}/images/og-2026-12.jpg`],
      address: { "@type": "PostalAddress", streetAddress: SITE.street, addressLocality: SITE.city, postalCode: SITE.postalCode, addressRegion: "מחוז חיפה", addressCountry: "IL" },
      geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
      hasMap: SITE.gbp,
      sameAs: [SITE.gbp, ...socialUrls()],
      areaServed: [
        { "@type": "City", name: "קרית אתא" }, { "@type": "City", name: "קרית ביאליק" }, { "@type": "City", name: "קרית מוצקין" },
        { "@type": "City", name: "קרית ים" }, { "@type": "City", name: "חיפה" }, { "@type": "AdministrativeArea", name: "מחוז חיפה" },
        { "@type": "AdministrativeArea", name: "מחוז הצפון" }, { "@type": "Country", name: "ישראל" },
      ],
      knowsLanguage: ["he"],
      knowsAbout: AREAS.map((a) => a.name),
      founder: { "@id": ID.person },
      employee: { "@id": ID.person },
      contactPoint: [
        { "@type": "ContactPoint", contactType: "customer service", telephone: PHONE, email: SITE.email, availableLanguage: ["Hebrew"], areaServed: "IL" },
      ],
      potentialAction: { "@type": "CommunicateAction", target: `https://wa.me/${SITE.whatsapp}`, name: "WhatsApp" },
      // hours as on the verified Google Business Profile (checked 13.12.2026)
      openingHoursSpecification: [
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], opens: "09:00", closes: "19:00" },
        { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "09:00", closes: "12:00" },
      ],
      // reviews stay as on-page text only: self-serving review markup on LegalService is ineligible for stars and risks a policy flag
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "תחומי עיסוק",
        itemListElement: AREAS.map((a) => ({ "@type": "Offer", itemOffered: serviceRef(a) })),
      },
    },
    {
      "@type": "Person",
      "@id": ID.person,
      name: "יאיר אפטרגוט",
      alternateName: ['עו"ד יאיר אפטרגוט', "Yair Aftergut"],
      honorificPrefix: 'עו"ד',
      jobTitle: "עורך דין",
      description: 'עורך דין לנזקי גוף ומיצוי זכויות. לוחם וחובש קרבי בגולני ונכה צה"ל; התמחה בלשכה המשפטית של המוסד לביטוח לאומי, מחוז חיפה. כ-15 שנות ניסיון בעולם הביטוח.',
      image: `${U}/images/about-portrait.webp`,
      url: `${U}/about`,
      telephone: PHONE,
      email: SITE.email,
      worksFor: { "@id": ID.office },
      memberOf: { "@type": "Organization", name: "לשכת עורכי הדין בישראל", url: "https://www.israelbar.org.il" },
      hasOccupation: { "@type": "Occupation", name: "עורך דין", occupationLocation: { "@type": "Country", name: "ישראל" } },
      knowsAbout: AREAS.map((a) => a.name),
      knowsLanguage: ["he"],
      sameAs: [SITE.gbp, ...socialUrls()],
    },
    {
      "@type": "WebSite",
      "@id": ID.site,
      url: U,
      name: SITE.name,
      inLanguage: "he-IL",
      publisher: { "@id": ID.office },
    },
  ],
};

export function serviceId(a: Area) { return `${U}/${a.slug}#service`; }
/** short, self-describing reference to an area's Service (valid on pages that don't hold the full node) */
export function serviceRef(a: Area) { return { "@type": "Service", "@id": serviceId(a), name: `עורך דין ${a.name}`, url: `${U}/${a.slug}` }; }

type Crumb = { name: string; path?: string };
export function crumbs(items: Crumb[], pageUrl: string) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [{ name: "דף הבית", path: "/" }, ...items].map((c, i) => ({
      "@type": "ListItem", position: i + 1, name: c.name, ...(c.path ? { item: c.path === "/" ? U : `${U}${c.path}` } : {}),
    })),
  };
}

/** WebPage node (+ breadcrumb) for any page. type: WebPage, AboutPage, ContactPage, CollectionPage... */
export function page(o: { path: string; name: string; description?: string; type?: string; crumbs?: Crumb[]; about?: object; extra?: object[]; image?: string; props?: object }) {
  const url = o.path === "/" ? U : `${U}${o.path}`;
  const graph: object[] = [
    {
      "@type": o.type || "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: o.name,
      ...(o.description ? { description: o.description } : {}),
      inLanguage: "he-IL",
      isPartOf: { "@id": ID.site },
      about: o.about || { "@id": ID.office },
      publisher: { "@id": ID.office },
      primaryImageOfPage: { "@type": "ImageObject", url: `${U}${o.image || "/images/about-portrait.webp"}` },
      ...(o.crumbs ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
      ...(o.props || {}),
    },
    ...(o.crumbs ? [crumbs(o.crumbs, url)] : []),
    ...(o.extra || []),
  ];
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Service node for a practice-area page. */
export function service(a: Area) {
  const url = `${U}/${a.slug}`;
  const hub = a.parent ? AREAS.find((x) => x.slug === a.parent) : undefined;
  return {
    "@type": "Service",
    "@id": serviceId(a),
    name: `עורך דין ${a.name}`,
    serviceType: a.name,
    description: a.sub,
    url,
    provider: { "@id": ID.office },
    areaServed: { "@type": "Country", name: "ישראל" },
    availableChannel: [
      { "@type": "ServiceChannel", servicePhone: { "@type": "ContactPoint", telephone: PHONE }, serviceLocation: { "@id": ID.office } },
      { "@type": "ServiceChannel", serviceUrl: `https://wa.me/${SITE.whatsapp}` },
    ],
    ...(hub ? { isRelatedTo: serviceRef(hub) } : {}),
    hasOfferCatalog: a.rights?.length ? { "@type": "OfferCatalog", name: `זכויות ב${a.name}`, itemListElement: a.rights.map((r) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: r.t, description: r.d } })) } : undefined,
  };
}
