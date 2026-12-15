import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next.js 16 renamed the `middleware` file convention to `proxy`.
// This proxy negotiates the locale and redirects/rewrites to the
// locale-prefixed URL space (/fr, /en).
export default createMiddleware(routing);

export const config = {
  // Match all pathnames except for
  // - API routes (webhooks must stay unprefixed): /api
  // - Next.js internals: /_next, /_vercel
  // - Files containing a dot (e.g. favicon.ico, images)
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
