import type { Metadata } from "next";
import Script from "next/script";
import { Frank_Ruhl_Libre, Heebo } from "next/font/google";
import "./globals.css";
import { Header, Footer, StickyBar } from "@/components/Chrome";
import { SITE } from "@/lib/site";

const display = Frank_Ruhl_Libre({ subsets: ["hebrew", "latin"], weight: ["500", "700"], variable: "--f-display" });
const text = Heebo({ subsets: ["hebrew", "latin"], weight: ["400", "500", "700"], variable: "--f-text" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | נזקי גוף, ביטוח לאומי ונכי צה"ל | קריית אתא`, template: `%s | ${SITE.name}` },
  description: 'עו"ד יאיר אפטרגוט: תאונות דרכים, תאונות עבודה, ביטוח לאומי, נכי צה"ל, נפגעי איבה ותביעות ביטוח. ייעוץ ראשוני ללא התחייבות.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={`${display.variable} ${text.variable}`}>
      <head>
        <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${SITE.gtmId}');`}</Script>
      </head>
      <body>
        <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${SITE.gtmId}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} /></noscript>
        <Header />
        <main>{children}</main>
        <Footer />
        <StickyBar />
      </body>
    </html>
  );
}
