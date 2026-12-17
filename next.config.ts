import type { NextConfig } from "next";

// Security headers for every response.
// CSP allows only this site plus the Google hosts that GTM, GA4, Google Ads conversions and the Maps embed need.
// 'unsafe-inline' for scripts is required by the inline Consent Mode / GTM bootstrap and JSON-LD;
// the host allowlist, object-src 'none', base-uri and form-action still block injected external code and form hijacking.
const preview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
const vercelLive = preview ? " https://vercel.live" : "";

const G_SCRIPT = "https://*.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://www.gstatic.com";
const G_CONNECT = "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://www.google.com https://www.google.co.il https://pagead2.googlesyndication.com https://www.googleadservices.com https://googleads.g.doubleclick.net";
const G_FRAME = "https://*.googletagmanager.com https://td.doubleclick.net https://*.doubleclick.net https://www.google.com https://maps.google.com";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${G_SCRIPT}${vercelLive}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${G_CONNECT}${vercelLive}`,
  `frame-src ${G_FRAME}${vercelLive}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const headers = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const config: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      // Article removed: the office does not handle non-work personal accidents via NII; private policies are under insurance claims.
      { source: "/blog/personal-accident-bituach-leumi", destination: "/insurance-claims", permanent: true },
      // City / torts / appeal / reservists pages removed (Yair, 16.12.2026): send any old link to the matching main page.
      { source: "/:area(work-accidents|road-accidents|bituach-leumi|idf-veterans)/:city(haifa|kiryat-ata|kiryat-bialik|kiryat-motzkin|kiryat-yam)", destination: "/:area", permanent: false },
      { source: "/torts/:path*", destination: "/", permanent: false },
      { source: "/medical-committee-appeal", destination: "/medical-committees", permanent: false },
      { source: "/reservists", destination: "/idf-veterans", permanent: false },
      // Micro-trauma page hidden (Yair, 17.12.2026): old links go to the work accidents page.
      { source: "/micro-trauma", destination: "/work-accidents", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers },
      // Lead API responses are never cached and never indexed.
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};
export default config;
