import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { analyticsOrigin, contentSecurityPolicy } from "./src/lib/security/csp";
import { datedPostFallback, frenchSiteRedirects, legacyRedirects } from "./src/lib/redirects";

const withNextIntl = createNextIntlPlugin();

const isDev = process.env.NODE_ENV !== "production";
// Use one document-wide policy: client navigation keeps the original page's CSP.
const csp = contentSecurityPolicy({
  dev: isDev,
  analyticsOrigin: analyticsOrigin(process.env.NEXT_PUBLIC_ANALYTICS_SRC),
});

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(isDev
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: { qualities: [75, 100] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      { source: "/en/visit", destination: "/en/contact", permanent: false },
      { source: "/en/elephants", destination: "/en", permanent: false },
      { source: "/en/elephants/:path*", destination: "/en", permanent: false },
      ...legacyRedirects.map((item) => ({ ...item, permanent: true })),
      ...frenchSiteRedirects.map((item) => ({ ...item, permanent: true })),
      // Imported articles must match before this generic WordPress pattern.
      { ...datedPostFallback, permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
