import type { Metadata } from "next";
import Script from "next/script";
import { Heebo } from "next/font/google";
import "./globals.css";
import { Header, Footer, StickyBar } from "@/components/Chrome";
import { SITE } from "@/lib/site";
import Cookies from "@/components/Cookies";
import A11y from "@/components/A11y";
import WaPrefill from "@/components/WaPrefill";
import ContactClicks from "@/components/ContactClicks";
import JsonLd from "@/components/JsonLd";
import LpSwitch from "@/components/LpChrome";
import { LpHeader, LpFooter } from "@/components/Lp";
import { siteGraph } from "@/lib/schema";
import { SEO, OG_IMAGE } from "@/lib/seo";

const text = Heebo({ subsets: ["hebrew", "latin"], weight: ["400", "500", "700", "800"], variable: "--f-text" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SEO["/"].title, template: `%s | ${SITE.name}` },
  description: SEO["/"].description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: `${SITE.url}/about` }],
  openGraph: { type: "website", locale: "he_IL", siteName: SITE.name, images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  formatDetection: { telephone: false },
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
        <JsonLd data={siteGraph} />
        <a href="#main" className="skip">דלג לתוכן הראשי</a>
        <LpSwitch lp={<LpHeader />}><Header /></LpSwitch>
        <main id="main" tabIndex={-1}>{children}</main>
        <LpSwitch lp={<LpFooter />}><Footer /></LpSwitch>
        <StickyBar />
        <Cookies />
        <A11y />
        <WaPrefill />
        <ContactClicks />
      </body>
    </html>
  );
}
