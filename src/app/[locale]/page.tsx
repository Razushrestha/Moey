import { Hero } from "@/components/home/hero";
import { DayTimeline } from "@/components/home/day-timeline";
import { ElephantProfiles } from "@/components/home/elephant-profiles";
import { CampaignHighlight } from "@/components/home/campaign-highlight";
import { AmountsImpact } from "@/components/home/amounts-impact";
import { TrustBlock } from "@/components/home/trust-block";
import { LatestNews } from "@/components/home/latest-news";
import { VisitVolunteer } from "@/components/home/visit-volunteer";
import { NewsletterSection } from "@/components/home/newsletter-section";

/**
 * Homepage (spec §5.1): hero, the day timeline ("Fund a day with Lucky and
 * Begam", spec §2), elephant profiles, active campaign, what amounts pay
 * for, trust block, latest news, visit & volunteer, newsletter.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <DayTimeline />
      <ElephantProfiles />
      <CampaignHighlight />
      <AmountsImpact />
      <TrustBlock />
      <LatestNews />
      <VisitVolunteer />
      <NewsletterSection />
    </>
  );
}
