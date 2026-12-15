import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { analyticsOrigin, contentSecurityPolicy } from "./src/lib/security/csp";
import { datedPostFallback, legacyRedirects } from "./src/lib/redirects";

const withNextIntl = createNextIntlPlugin();

const isDev = process.env.NODE_ENV !== "production";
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
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      ...legacyRedirects.map((item) => ({ ...item, permanent: true })),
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
