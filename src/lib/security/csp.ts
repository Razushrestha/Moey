/**
 * Static CSP. A per-request nonce (Next.js docs) forces dynamic rendering
 * of every page, which fights the static shell and the LCP target.
 * Inline scripts stay allowed because Next injects its bootstrap that way.
 * `unsafe-eval` is development-only (React's dev overlay).
 */
export function contentSecurityPolicy(options: {
  dev: boolean;
  analyticsOrigin?: string;
}): string {
  const script = ["'self'", "'unsafe-inline'"];
  if (options.dev) script.push("'unsafe-eval'");
  if (options.analyticsOrigin) script.push(options.analyticsOrigin);

  const connect = ["'self'"];
  if (options.analyticsOrigin) connect.push(options.analyticsOrigin);

  const directives = [
    "default-src 'self'",
    `script-src ${script.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://res.cloudinary.com",
    "font-src 'self'",
    `connect-src ${connect.join(" ")}`,
    "frame-src https://www.youtube-nocookie.com https://www.google.com/maps/embed",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (!options.dev) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

export function analyticsOrigin(scriptUrl: string | undefined): string | undefined {
  if (!scriptUrl) return undefined;
  try {
    const url = new URL(scriptUrl);
    if (url.protocol !== "https:") return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}
