import type { Metadata } from "next";
import Script from "next/script";
import { Heebo } from "next/font/google";
import "./globals.css";
import { Header, Footer, StickyBar } from "@/components/Chrome";
import { SITE } from "@/lib/site";
import Cookies from "@/components/Cookies";
import A11y from "@/components/A11y";

const text = Heebo({ subsets: ["hebrew", "latin"], weight: ["400", "500", "700", "800"], variable: "--f-text" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | נזקי גוף, ביטוח לאומי ונכי צה"ל | קריית אתא`, template: `%s | ${SITE.name}` },
  description: 'עו"ד יאיר אפטרגוט: תאונות דרכים, תאונות עבודה, ביטוח לאומי, נכי צה"ל, נפגעי איבה ותביעות ביטוח. ייעוץ ראשוני ללא התחייבות.',
  openGraph: { type: "website", locale: "he_IL", siteName: SITE.name, images: [{ url: "/images/yair.jpg", width: 900, height: 1350, alt: SITE.name }] },
  formatDetection: { telephone: false },
};

// Local business markup: name, address and phone match the Google Business Profile (NAP consistency).
const LD = {
  "@context": "https://schema.org",
  "@type": "LegalService",
  "@id": `${SITE.url}/#office`,
  name: SITE.name,
  url: SITE.url,
  telephone: "+972-50-477-4032",
  email: SITE.email,
  image: `${SITE.url}/images/yair.jpg`,
  logo: `${SITE.url}/images/logo.jpg`,
  address: { "@type": "PostalAddress", streetAddress: SITE.street, addressLocality: SITE.city, addressCountry: "IL" },
  geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
  areaServed: ["קריית אתא", "הקריות", "חיפה", "הצפון"],
  hasMap: SITE.gbp,
  sameAs: [SITE.gbp],
  founder: { "@type": "Person", name: "יאיר אפטרגוט", jobTitle: "עורך דין" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={text.variable}>
      <head>
        {/* Consent Mode v2: measurement/ads cookies are off until the visitor accepts in the cookie banner. */}
        <Script id="consent" strategy="beforeInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;var c=null;try{c=localStorage.getItem('ya_consent')}catch(e){}gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});if(c==='all'){gtag('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'})}`}</Script>
        <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${SITE.gtmId}');`}</Script>
      </head>
      <body>
        <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${SITE.gtmId}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} /></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
        <a href="#main" className="skip">דלג לתוכן הראשי</a>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <StickyBar />
        <Cookies />
        <A11y />
      </body>
    </html>
  );
}
