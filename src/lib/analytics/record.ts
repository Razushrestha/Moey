import { cookies } from "next/headers";
import { dbConnect } from "@/lib/db/mongoose";
import { AnalyticsEvent, type AnalyticsEventName } from "@/lib/db/models";

export type AnalyticsInput = {
  event: AnalyticsEventName;
  locale: "fr" | "en";
  path?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
};

function clip(value: string | undefined): string | undefined {
  const trimmed = value?.trim().slice(0, 80);
  return trimmed ? trimmed : undefined;
}

/** Campaign parameters from the first-party cookie, only after consent. */
export async function readConsentedUtm(): Promise<
  Pick<AnalyticsInput, "utmSource" | "utmMedium" | "utmCampaign">
> {
  try {
    const jar = await cookies();
    if (jar.get("moey_consent")?.value !== "accepted") return {};
    const raw = jar.get("moey_utm")?.value;
    if (!raw) return {};
    const [source, medium, campaign] = decodeURIComponent(raw).split("|");
    return {
      utmSource: clip(source),
      utmMedium: clip(medium),
      utmCampaign: clip(campaign),
    };
  } catch {
    return {};
  }
}

/**
 * First-party measurement. No IP, no email. Without MongoDB the call is a
 * no-op so a missing database never fails a payment or a page.
 */
export async function recordAnalytics(input: AnalyticsInput): Promise<void> {
  if (!process.env.MONGODB_URI) return;
  try {
    await dbConnect();
    await AnalyticsEvent.create({
      event: input.event,
      locale: input.locale,
      path: input.path?.slice(0, 200) ?? "",
      utmSource: input.utmSource,
      utmMedium: input.utmMedium,
      utmCampaign: input.utmCampaign,
    });
  } catch (error) {
    console.error("[analytics] not recorded:", error);
  }
}
