import { recordAnalytics, readConsentedUtm } from "@/lib/analytics/record";
import { allowRequest } from "@/lib/security/request";

/** Donate-click beacon. No personal data. Always 204 so the browser ignores the result. */
export async function POST(request: Request): Promise<Response> {
  if (!(await allowRequest("analytics", 30))) {
    return new Response(null, { status: 204 });
  }
  const body = (await request.json().catch(() => null)) as { event?: string; path?: string } | null;
  if (body?.event !== "donate_click") {
    return new Response(null, { status: 204 });
  }
  const path = typeof body.path === "string" ? body.path : "";
  const locale = path.startsWith("/fr") ? "fr" : "en";
  const utm = await readConsentedUtm();
  await recordAnalytics({ event: "donate_click", locale, path, ...utm });
  return new Response(null, { status: 204 });
}
